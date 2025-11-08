import redis from '../config/redis';
import { AttendanceEvent } from '../shared/models/AttendanceEvent';
import { logger } from './logger';
import { v4 as uuidv4 } from 'uuid';

/**
 * Event Queue utility for emitting attendance events to Redis
 * Uses Redis LIST data structure with LPUSH for queue operations
 */

const EVENT_QUEUE_KEY = 'attendance:events';

/**
 * Emit an attendance event to the Redis queue
 * Events are consumed by the Report Service for async processing
 * 
 * @param employeeId - The employee ID
 * @param type - The event type ('check-in' or 'check-out')
 * @param timestamp - The event timestamp
 */
export async function emitAttendanceEvent(
  employeeId: number,
  type: 'check-in' | 'check-out',
  timestamp: Date
): Promise<void> {
  try {
    const event: AttendanceEvent = {
      eventId: uuidv4(),
      employeeId,
      type,
      timestamp: timestamp.toISOString(),
    };

    // Push event to Redis list (LPUSH adds to the head of the list)
    await redis.lpush(EVENT_QUEUE_KEY, JSON.stringify(event));

    logger.info('Attendance event emitted to queue', {
      eventId: event.eventId,
      employeeId,
      type,
      queueKey: EVENT_QUEUE_KEY,
    });
  } catch (error) {
    logger.error('Failed to emit attendance event to queue', {
      employeeId,
      type,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    // Don't throw - event emission failure shouldn't break the check-in/out flow
    // The event can be recovered from the database if needed
  }
}

/**
 * Get the current queue length (for monitoring/debugging)
 * 
 * @returns The number of events in the queue
 */
export async function getQueueLength(): Promise<number> {
  try {
    return await redis.llen(EVENT_QUEUE_KEY);
  } catch (error) {
    logger.error('Failed to get queue length', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return -1;
  }
}
