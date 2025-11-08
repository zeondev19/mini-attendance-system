import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../shared/middleware/auth.middleware';
import { CheckInResponse, CheckOutResponse, GetStatusResponse } from '../shared/api/attendance.types';
import { createAttendanceRecord } from '../models/AttendanceRecord.model';
import { validateCheckIn, validateCheckOut } from '../validators/attendance.validator';
import { getAttendanceStatus, updateAttendanceStatus } from '../utils/statusCache';
import { emitAttendanceEvent } from '../utils/eventQueue';
import { logger } from '../utils/logger';

/**
 * Attendance Controller
 * Handles check-in, check-out, and status operations
 */

/**
 * Handle check-in request
 * 
 * Flow:
 * 1. Extract employee ID from JWT token
 * 2. Validate business rule (no double check-in)
 * 3. Persist check-in record to database
 * 4. Update Redis cache with new status
 * 5. Emit event to Redis queue for async processing
 * 6. Return 201 response with created record
 * 
 * @param req - Authenticated request with user info
 * @param res - Express response
 * @param next - Express next function
 */
export async function checkIn(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const startTime = Date.now();

  try {
    // Extract employee ID from JWT token
    const employeeId = req.user?.userId;

    if (!employeeId) {
      throw new Error('User ID not found in token');
    }

    logger.info('Check-in request received', { employeeId });

    // Step 1: Validate business rule - prevent double check-in
    await validateCheckIn(employeeId);

    // Step 2: Create timestamp for this check-in
    const timestamp = new Date();

    // Step 3: Persist check-in record to MySQL database
    const record = await createAttendanceRecord(employeeId, 'check-in', timestamp);

    // Step 4: Update Redis cache with new status
    await updateAttendanceStatus({
      employeeId,
      currentStatus: 'checked-in',
      lastEvent: {
        type: 'check-in',
        timestamp: timestamp.toISOString(),
      },
    });

    // Step 5: Emit check-in event to Redis queue (async, non-blocking)
    // This is fire-and-forget - we don't wait for it to complete
    emitAttendanceEvent(employeeId, 'check-in', timestamp).catch((error) => {
      logger.error('Event emission failed (non-blocking)', {
        employeeId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    });

    // Step 6: Return 201 response with created record
    const response: CheckInResponse = {
      id: record.id,
      employeeId: record.employeeId,
      type: 'check-in',
      timestamp: record.timestamp.toISOString(),
    };

    const duration = Date.now() - startTime;
    logger.info('Check-in completed successfully', {
      employeeId,
      recordId: record.id,
      duration,
    });

    res.status(201).json(response);
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Check-in failed', {
      employeeId: req.user?.userId,
      duration,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    next(error);
  }
}

/**
 * Handle check-out request
 * 
 * Flow:
 * 1. Extract employee ID from JWT token
 * 2. Validate business rule (must have prior check-in)
 * 3. Persist check-out record to database
 * 4. Update Redis cache with new status
 * 5. Emit event to Redis queue for async processing
 * 6. Return 201 response with created record
 * 
 * @param req - Authenticated request with user info
 * @param res - Express response
 * @param next - Express next function
 */
export async function checkOut(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const startTime = Date.now();

  try {
    // Extract employee ID from JWT token
    const employeeId = req.user?.userId;

    if (!employeeId) {
      throw new Error('User ID not found in token');
    }

    logger.info('Check-out request received', { employeeId });

    // Step 1: Validate business rule - prevent check-out without check-in
    await validateCheckOut(employeeId);

    // Step 2: Create timestamp for this check-out
    const timestamp = new Date();

    // Step 3: Persist check-out record to MySQL database
    const record = await createAttendanceRecord(employeeId, 'check-out', timestamp);

    // Step 4: Update Redis cache with new status
    await updateAttendanceStatus({
      employeeId,
      currentStatus: 'checked-out',
      lastEvent: {
        type: 'check-out',
        timestamp: timestamp.toISOString(),
      },
    });

    // Step 5: Emit check-out event to Redis queue (async, non-blocking)
    // This is fire-and-forget - we don't wait for it to complete
    emitAttendanceEvent(employeeId, 'check-out', timestamp).catch((error) => {
      logger.error('Event emission failed (non-blocking)', {
        employeeId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    });

    // Step 6: Return 201 response with created record
    const response: CheckOutResponse = {
      id: record.id,
      employeeId: record.employeeId,
      type: 'check-out',
      timestamp: record.timestamp.toISOString(),
    };

    const duration = Date.now() - startTime;
    logger.info('Check-out completed successfully', {
      employeeId,
      recordId: record.id,
      duration,
    });

    res.status(201).json(response);
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Check-out failed', {
      employeeId: req.user?.userId,
      duration,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    next(error);
  }
}

/**
 * Get attendance status for an employee
 * 
 * Flow:
 * 1. Extract employee ID from route params
 * 2. Retrieve status from Redis cache (or database if cache miss)
 * 3. Return 200 response with status information
 * 
 * @param req - Authenticated request with employeeId param
 * @param res - Express response
 * @param next - Express next function
 */
export async function getStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const startTime = Date.now();

  try {
    // Extract employee ID from route params
    const employeeId = parseInt(req.params.employeeId, 10);

    if (isNaN(employeeId)) {
      throw new Error('Invalid employee ID');
    }

    logger.info('Status request received', { employeeId });

    // Get attendance status (checks cache first, then database)
    const status = await getAttendanceStatus(employeeId);

    const response: GetStatusResponse = status;

    const duration = Date.now() - startTime;
    logger.info('Status retrieved successfully', {
      employeeId,
      currentStatus: status.currentStatus,
      duration,
    });

    res.status(200).json(response);
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error('Status retrieval failed', {
      employeeId: req.params.employeeId,
      duration,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    next(error);
  }
}
