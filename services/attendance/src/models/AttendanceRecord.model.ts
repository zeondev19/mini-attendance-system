import pool from '../config/database';
import { AttendanceRecord } from '../shared/models/AttendanceRecord';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { logger } from '../utils/logger';

/**
 * AttendanceRecord Model
 * Handles database operations for attendance records
 */

/**
 * Create a new attendance record in the database
 * 
 * @param employeeId - The employee ID
 * @param type - The event type ('check-in' or 'check-out')
 * @param timestamp - The timestamp of the event
 * @returns The created AttendanceRecord with generated ID
 */
export async function createAttendanceRecord(
  employeeId: number,
  type: 'check-in' | 'check-out',
  timestamp: Date
): Promise<AttendanceRecord> {
  try {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO attendance_records (employee_id, type, timestamp) 
       VALUES (?, ?, ?)`,
      [employeeId, type, timestamp]
    );

    const record: AttendanceRecord = {
      id: result.insertId,
      employeeId,
      type,
      timestamp,
      createdAt: new Date(),
    };

    logger.info('Attendance record created', {
      recordId: record.id,
      employeeId,
      type,
    });

    return record;
  } catch (error) {
    logger.error('Failed to create attendance record', {
      employeeId,
      type,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}

/**
 * Get the most recent attendance record for an employee
 * 
 * @param employeeId - The employee ID
 * @returns The most recent AttendanceRecord or null if none exists
 */
export async function getLatestAttendanceRecord(
  employeeId: number
): Promise<AttendanceRecord | null> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, employee_id as employeeId, type, timestamp, created_at as createdAt
       FROM attendance_records 
       WHERE employee_id = ? 
       ORDER BY timestamp DESC 
       LIMIT 1`,
      [employeeId]
    );

    if (rows.length === 0) {
      return null;
    }

    const row = rows[0];
    return {
      id: row.id,
      employeeId: row.employeeId,
      type: row.type,
      timestamp: new Date(row.timestamp),
      createdAt: row.createdAt ? new Date(row.createdAt) : undefined,
    };
  } catch (error) {
    logger.error('Failed to get latest attendance record', {
      employeeId,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}

/**
 * Get attendance records for an employee within a date range
 * 
 * @param employeeId - The employee ID
 * @param startDate - Start date (inclusive)
 * @param endDate - End date (inclusive)
 * @returns Array of AttendanceRecords
 */
export async function getAttendanceRecordsByDateRange(
  employeeId: number,
  startDate: Date,
  endDate: Date
): Promise<AttendanceRecord[]> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, employee_id as employeeId, type, timestamp, created_at as createdAt
       FROM attendance_records 
       WHERE employee_id = ? 
         AND timestamp >= ? 
         AND timestamp <= ?
       ORDER BY timestamp ASC`,
      [employeeId, startDate, endDate]
    );

    return rows.map((row) => ({
      id: row.id,
      employeeId: row.employeeId,
      type: row.type,
      timestamp: new Date(row.timestamp),
      createdAt: row.createdAt ? new Date(row.createdAt) : undefined,
    }));
  } catch (error) {
    logger.error('Failed to get attendance records by date range', {
      employeeId,
      startDate,
      endDate,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
}
