import redis from '../config/redis';
import { logger } from '../utils/logger';
import { AttendanceEvent } from '../shared/models/AttendanceEvent';
import { AttendanceSummaryModel } from '../models/AttendanceSummary.model';
import {
  extractDate,
  extractTime,
  calculateWorkHours,
  calculateStatus,
} from '../utils/summaryCalculator';
import { invalidateReportCache } from '../utils/reportCache';

const QUEUE_KEY = 'attendance:events';
const BLOCK_TIMEOUT = 5; // seconds to block waiting for events
const MAX_RETRIES = 3;
const INITIAL_BACKOFF = 1000; // 1 second

/**
 * Calculate exponential backoff delay
 */
function calculateBackoff(attempt: number): number {
  return INITIAL_BACKOFF * Math.pow(2, attempt - 1);
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Process a single attendance event
 * Updates or creates attendance summary based on the event
 */
async function processEvent(event: AttendanceEvent): Promise<void> {
  const { employeeId, type, timestamp } = event;

  // Extract date and time from timestamp
  const date = extractDate(timestamp);
  const time = extractTime(timestamp);

  logger.info('Processing attendance event', {
    eventId: event.eventId,
    employeeId,
    type,
    date,
    time,
  });

  // Find existing summary for this employee and date
  const existingSummary = await AttendanceSummaryModel.findByEmployeeAndDate(
    employeeId,
    date
  );

  if (type === 'check-in') {
    // Handle check-in event
    if (existingSummary) {
      // Only update check-in if this is earlier than existing OR if no check-in exists
      const shouldUpdateCheckIn = !existingSummary.check_in_time || time < existingSummary.check_in_time;
      
      if (shouldUpdateCheckIn) {
        const status = calculateStatus(time, existingSummary.check_out_time);
        const workHours = calculateWorkHours(time, existingSummary.check_out_time);

        await AttendanceSummaryModel.update(existingSummary.id, {
          checkInTime: time,
          status,
          workHours,
        });

        logger.info('Updated summary with earlier check-in', {
          summaryId: existingSummary.id,
          employeeId,
          date,
          checkInTime: time,
          previousCheckIn: existingSummary.check_in_time,
          status,
          workHours,
        });
      } else {
        logger.info('Skipped check-in update (not earlier than existing)', {
          summaryId: existingSummary.id,
          employeeId,
          date,
          newCheckIn: time,
          existingCheckIn: existingSummary.check_in_time,
        });
      }
    } else {
      // Create new summary with check-in
      const status = calculateStatus(time, null);

      await AttendanceSummaryModel.create({
        employeeId,
        date,
        checkInTime: time,
        checkOutTime: null,
        status,
        workHours: 0,
      });

      logger.info('Created summary with check-in', {
        employeeId,
        date,
        checkInTime: time,
        status,
      });
    }
  } else if (type === 'check-out') {
    // Handle check-out event
    if (existingSummary) {
      // Only update check-out if this is later than existing OR if no check-out exists
      const shouldUpdateCheckOut = !existingSummary.check_out_time || time > existingSummary.check_out_time;
      
      if (shouldUpdateCheckOut) {
        const status = calculateStatus(existingSummary.check_in_time, time);
        const workHours = calculateWorkHours(existingSummary.check_in_time, time);

        await AttendanceSummaryModel.update(existingSummary.id, {
          checkOutTime: time,
          status,
          workHours,
        });

        logger.info('Updated summary with later check-out', {
          summaryId: existingSummary.id,
          employeeId,
          date,
          checkOutTime: time,
          previousCheckOut: existingSummary.check_out_time,
          status,
          workHours,
        });
      } else {
        logger.info('Skipped check-out update (not later than existing)', {
          summaryId: existingSummary.id,
          employeeId,
          date,
          newCheckOut: time,
          existingCheckOut: existingSummary.check_out_time,
        });
      }
    } else {
      // Create new summary with only check-out (unusual case)
      // This shouldn't happen normally, but we handle it gracefully
      const status = calculateStatus(null, time);

      await AttendanceSummaryModel.create({
        employeeId,
        date,
        checkInTime: null,
        checkOutTime: time,
        status,
        workHours: 0,
      });

      logger.warn('Created summary with check-out only (no prior check-in)', {
        employeeId,
        date,
        checkOutTime: time,
        status,
      });
    }
  }
}

/**
 * Process event with retry logic
 */
async function processEventWithRetry(event: AttendanceEvent): Promise<void> {
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      logger.info('Processing attendance event', {
        eventId: event.eventId,
        employeeId: event.employeeId,
        type: event.type,
        attempt,
        maxRetries: MAX_RETRIES,
      });
      
      await processEvent(event);
      
      // Invalidate report cache after successful event processing
      await invalidateReportCache();
      
      logger.info('Event processed successfully', {
        eventId: event.eventId,
        employeeId: event.employeeId,
        type: event.type,
        attempt,
      });
      
      return; // Success, exit retry loop
      
    } catch (error) {
      lastError = error as Error;
      
      logger.warn('Event processing failed', {
        eventId: event.eventId,
        employeeId: event.employeeId,
        type: event.type,
        attempt,
        maxRetries: MAX_RETRIES,
        error: lastError.message,
      });
      
      // If not the last attempt, wait with exponential backoff
      if (attempt < MAX_RETRIES) {
        const backoffDelay = calculateBackoff(attempt);
        logger.info('Retrying event processing', {
          eventId: event.eventId,
          attempt: attempt + 1,
          backoffDelay,
        });
        await sleep(backoffDelay);
      }
    }
  }
  
  // All retries exhausted
  logger.error('Event processing failed after all retries', {
    eventId: event.eventId,
    employeeId: event.employeeId,
    type: event.type,
    attempts: MAX_RETRIES,
    error: lastError?.message,
    stack: lastError?.stack,
  });
  
  // TODO: Move to dead-letter queue for manual review
  // This could be implemented as a future enhancement
}

/**
 * Parse event from JSON string
 */
function parseEvent(eventData: string): AttendanceEvent | null {
  try {
    const event = JSON.parse(eventData) as AttendanceEvent;
    
    // Validate required fields
    if (!event.eventId || !event.employeeId || !event.type || !event.timestamp) {
      logger.error('Invalid event structure', { eventData });
      return null;
    }
    
    // Validate event type
    if (event.type !== 'check-in' && event.type !== 'check-out') {
      logger.error('Invalid event type', { eventData });
      return null;
    }
    
    return event;
  } catch (error) {
    logger.error('Failed to parse event', {
      eventData,
      error: (error as Error).message,
    });
    return null;
  }
}

/**
 * Main worker loop - consumes events from Redis queue
 */
async function startWorker(): Promise<void> {
  logger.info('Event consumer worker starting', {
    queueKey: QUEUE_KEY,
    blockTimeout: BLOCK_TIMEOUT,
    maxRetries: MAX_RETRIES,
  });
  
  let isRunning = true;
  
  // Graceful shutdown handler
  const shutdown = async () => {
    logger.info('Event consumer worker shutting down');
    isRunning = false;
  };
  
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
  
  while (isRunning) {
    try {
      // BRPOP blocks until an event is available or timeout occurs
      // Returns [queueKey, eventData] or null if timeout
      const result = await redis.brpop(QUEUE_KEY, BLOCK_TIMEOUT);
      
      if (!result) {
        // Timeout occurred, no events available
        continue;
      }
      
      const [, eventData] = result;
      
      // Parse the event
      const event = parseEvent(eventData);
      
      if (!event) {
        // Invalid event, skip it
        continue;
      }
      
      // Process the event with retry logic
      await processEventWithRetry(event);
      
    } catch (error) {
      logger.error('Error in event consumer worker loop', {
        error: (error as Error).message,
        stack: (error as Error).stack,
      });
      
      // Wait a bit before continuing to avoid tight error loops
      await sleep(1000);
    }
  }
  
  logger.info('Event consumer worker stopped');
}

/**
 * Export the worker start function
 */
export { startWorker };
