import { pool } from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { logger } from '../utils/logger';

/**
 * Database representation of attendance summary
 */
interface AttendanceSummaryRow extends RowDataPacket {
  id: number;
  employee_id: number;
  date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  status: 'present' | 'late' | 'early-leave' | 'absent';
  work_hours: number;
  created_at: Date;
  updated_at: Date;
}

/**
 * Summary data for upsert operations
 */
export interface SummaryData {
  employeeId: number;
  date: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  status: 'present' | 'late' | 'early-leave' | 'absent';
  workHours: number;
}

/**
 * AttendanceSummary Model
 * Handles database operations for attendance summaries
 */
export class AttendanceSummaryModel {
  /**
   * Find summary by employee ID and date
   */
  static async findByEmployeeAndDate(
    employeeId: number,
    date: string
  ): Promise<AttendanceSummaryRow | null> {
    try {
      const [rows] = await pool.query<AttendanceSummaryRow[]>(
        `SELECT * FROM attendance_summaries 
         WHERE employee_id = ? AND date = ?`,
        [employeeId, date]
      );

      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      logger.error('Failed to find attendance summary', {
        employeeId,
        date,
        error: (error as Error).message,
      });
      throw error;
    }
  }

  /**
   * Create a new attendance summary
   */
  static async create(data: SummaryData): Promise<number> {
    try {
      const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO attendance_summaries 
         (employee_id, date, check_in_time, check_out_time, status, work_hours)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          data.employeeId,
          data.date,
          data.checkInTime || null,
          data.checkOutTime || null,
          data.status,
          data.workHours,
        ]
      );

      logger.info('Attendance summary created', {
        summaryId: result.insertId,
        employeeId: data.employeeId,
        date: data.date,
      });

      return result.insertId;
    } catch (error) {
      logger.error('Failed to create attendance summary', {
        data,
        error: (error as Error).message,
      });
      throw error;
    }
  }

  /**
   * Update an existing attendance summary
   */
  static async update(id: number, data: Partial<SummaryData>): Promise<void> {
    try {
      const updates: string[] = [];
      const values: any[] = [];

      if (data.checkInTime !== undefined) {
        updates.push('check_in_time = ?');
        values.push(data.checkInTime);
      }

      if (data.checkOutTime !== undefined) {
        updates.push('check_out_time = ?');
        values.push(data.checkOutTime);
      }

      if (data.status !== undefined) {
        updates.push('status = ?');
        values.push(data.status);
      }

      if (data.workHours !== undefined) {
        updates.push('work_hours = ?');
        values.push(data.workHours);
      }

      if (updates.length === 0) {
        return; // Nothing to update
      }

      values.push(id);

      await pool.query(
        `UPDATE attendance_summaries 
         SET ${updates.join(', ')}
         WHERE id = ?`,
        values
      );

      logger.info('Attendance summary updated', {
        summaryId: id,
        updates: Object.keys(data),
      });
    } catch (error) {
      logger.error('Failed to update attendance summary', {
        id,
        data,
        error: (error as Error).message,
      });
      throw error;
    }
  }

  /**
   * Upsert (insert or update) attendance summary
   * Uses MySQL's ON DUPLICATE KEY UPDATE
   */
  static async upsert(data: SummaryData): Promise<void> {
    try {
      await pool.query(
        `INSERT INTO attendance_summaries 
         (employee_id, date, check_in_time, check_out_time, status, work_hours)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           check_in_time = VALUES(check_in_time),
           check_out_time = VALUES(check_out_time),
           status = VALUES(status),
           work_hours = VALUES(work_hours)`,
        [
          data.employeeId,
          data.date,
          data.checkInTime || null,
          data.checkOutTime || null,
          data.status,
          data.workHours,
        ]
      );

      logger.info('Attendance summary upserted', {
        employeeId: data.employeeId,
        date: data.date,
        status: data.status,
        workHours: data.workHours,
      });
    } catch (error) {
      logger.error('Failed to upsert attendance summary', {
        data,
        error: (error as Error).message,
      });
      throw error;
    }
  }
}
