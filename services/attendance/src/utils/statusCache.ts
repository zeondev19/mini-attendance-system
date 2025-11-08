import redis from '../config/redis';
import { AttendanceStatus } from '../shared/api/attendance.types';
import { logger } from './logger';
import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

/**
 * Redis cache utility for attendance status management
 * Implements caching with 24-hour TTL and database fallback
 */

const CACHE_KEY_PREFIX = 'attendance:status:';
const CACHE_TTL_SECONDS = 24 * 60 * 60; // 24 hours

/**
 * Generate Redis cache key for employee attendance status
 */
function getCacheKey(employeeId: number): string {
  return `${CACHE_KEY_PREFIX}${employeeId}`;
}

/**
 * Get attendance status from database
 * Queries the most recent attendance record for the employee
 */
async function getStatusFromDatabase(employeeId: number): Promise<AttendanceStatus | null> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT type, timestamp 
       FROM attendance_records 
       WHERE employee_id = ? 
       ORDER BY timestamp DESC 
       LIMIT 1`,
      [employeeId]
    );

    if (rows.length === 0) {
      // No records found - employee has never checked in
      return {
        employeeId,
        currentStatus: 'checked-out',
        lastEvent: {
          type: 'check-out',
          timestamp: new Date().toISOString(),
        },
      };
    }

    const record = rows[0];
    const currentStatus = record.type === 'check-in' ? 'checked-in' : 'checked-out';

    return {
      employeeId,
      currentStatus,
      lastEvent: {
        type: record.type,
        timestamp: new Date(record.timestamp).toISOString(),
      },
    };
  } catch (error) {
    logger.error('Failed to get attendance status from database', {
      employeeId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}

/**
 * Get attendance status for an employee
 * Checks Redis cache first, falls back to database if not found
 * 
 * @param employeeId - The employee ID to get status for
 * @returns AttendanceStatus object with current status and last event
 */
export async function getAttendanceStatus(employeeId: number): Promise<AttendanceStatus> {
  const cacheKey = getCacheKey(employeeId);

  try {
    // Try to get from Redis cache first
    const cachedData = await redis.hgetall(cacheKey);

    if (cachedData && cachedData.currentStatus) {
      logger.debug('Attendance status retrieved from cache', { employeeId });
      
      return {
        employeeId,
        currentStatus: cachedData.currentStatus as 'checked-in' | 'checked-out',
        lastEvent: {
          type: cachedData.lastEventType as 'check-in' | 'check-out',
          timestamp: cachedData.lastEventTime,
        },
      };
    }

    // Cache miss - get from database
    logger.debug('Cache miss, fetching attendance status from database', { employeeId });
    const status = await getStatusFromDatabase(employeeId);

    if (status) {
      // Update cache for future requests
      await updateAttendanceStatus(status);
    }

    return status!;
  } catch (error) {
    logger.error('Failed to get attendance status', {
      employeeId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    
    // If Redis fails, try database directly
    const status = await getStatusFromDatabase(employeeId);
    return status!;
  }
}

/**
 * Update attendance status in Redis cache
 * Sets 24-hour TTL on cache entries
 * 
 * @param status - The AttendanceStatus object to cache
 */
export async function updateAttendanceStatus(status: AttendanceStatus): Promise<void> {
  const cacheKey = getCacheKey(status.employeeId);

  try {
    // Store status as Redis hash
    await redis.hset(cacheKey, {
      currentStatus: status.currentStatus,
      lastEventType: status.lastEvent.type,
      lastEventTime: status.lastEvent.timestamp,
    });

    // Set TTL to 24 hours
    await redis.expire(cacheKey, CACHE_TTL_SECONDS);

    logger.debug('Attendance status updated in cache', {
      employeeId: status.employeeId,
      status: status.currentStatus,
      ttl: CACHE_TTL_SECONDS,
    });
  } catch (error) {
    logger.error('Failed to update attendance status in cache', {
      employeeId: status.employeeId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    // Don't throw - cache update failure shouldn't break the flow
  }
}
