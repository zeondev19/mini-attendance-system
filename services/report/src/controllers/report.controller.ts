import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/database';
import { RowDataPacket } from 'mysql2/promise';
import { logger } from '../utils/logger';
import {
  GetAttendanceReportRequest,
  GetAttendanceReportResponse,
  AttendanceSummary,
  ExportAttendanceReportRequest,
} from '../shared/api/report.types';
import { getCachedReport, setCachedReport } from '../utils/reportCache';
import { Parser } from '@json2csv/plainjs';

/**
 * Database row structure for attendance summary with employee name
 */
interface AttendanceSummaryRow extends RowDataPacket {
  id: number;
  employee_id: number;
  employee_name: string;
  date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  status: 'present' | 'late' | 'early-leave' | 'absent';
  work_hours: number;
}

/**
 * Get attendance report with filtering and pagination
 * GET /api/reports/attendance
 */
export async function getAttendanceReport(
  req: Request<{}, {}, {}, GetAttendanceReportRequest>,
  res: Response<GetAttendanceReportResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const {
      startDate,
      endDate,
      employeeId,
      status,
      page = 1,
      limit = 10,
    } = req.query;

    // Check cache first
    const cachedReport = await getCachedReport(req.query);
    if (cachedReport) {
      logger.info('Returning cached attendance report', {
        filters: { startDate, endDate, employeeId, status },
        page,
        limit,
      });
      res.status(200).json(cachedReport);
      return;
    }

    // Build WHERE clause dynamically
    const conditions: string[] = [];
    const params: any[] = [];

    if (startDate) {
      conditions.push('s.date >= ?');
      params.push(startDate);
    }

    if (endDate) {
      conditions.push('s.date <= ?');
      params.push(endDate);
    }

    if (employeeId) {
      conditions.push('s.employee_id = ?');
      params.push(Number(employeeId));
    }

    if (status) {
      conditions.push('s.status = ?');
      params.push(status);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM attendance_summaries s
      ${whereClause}
    `;

    const [countRows] = await pool.query<RowDataPacket[]>(countQuery, params);
    const total = countRows[0].total;

    // Calculate pagination
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Math.min(100, Number(limit))); // Max 100 items per page
    const offset = (pageNum - 1) * limitNum;
    const totalPages = Math.ceil(total / limitNum);

    // Get paginated data with employee names
    const dataQuery = `
      SELECT 
        s.id,
        s.employee_id,
        u.name as employee_name,
        s.date,
        s.check_in_time,
        s.check_out_time,
        s.status,
        s.work_hours
      FROM attendance_summaries s
      INNER JOIN users u ON s.employee_id = u.id
      ${whereClause}
      ORDER BY s.date DESC, s.employee_id ASC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await pool.query<AttendanceSummaryRow[]>(dataQuery, [
      ...params,
      limitNum,
      offset,
    ]);

    // Transform database rows to API response format
    const data: AttendanceSummary[] = rows.map((row) => ({
      id: row.id,
      employeeId: row.employee_id,
      employeeName: row.employee_name,
      date: row.date,
      checkInTime: row.check_in_time,
      checkOutTime: row.check_out_time,
      status: row.status,
      workHours: Number(row.work_hours),
    }));

    const responseData: GetAttendanceReportResponse = {
      data,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
      },
    };

    // Cache the report data
    await setCachedReport(req.query, responseData);

    logger.info('Attendance report retrieved', {
      filters: { startDate, endDate, employeeId, status },
      total,
      page: pageNum,
      limit: limitNum,
      resultCount: data.length,
    });

    res.status(200).json(responseData);
  } catch (error) {
    logger.error('Failed to retrieve attendance report', {
      error: (error as Error).message,
      stack: (error as Error).stack,
    });
    next(error);
  }
}

/**
 * Export attendance report as CSV or JSON
 * GET /api/reports/attendance/export
 */
export async function exportAttendanceReport(
  req: Request<{}, {}, {}, ExportAttendanceReportRequest>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      startDate,
      endDate,
      employeeId,
      status,
      format,
    } = req.query;

    // Validate format parameter
    if (!format || (format !== 'csv' && format !== 'json')) {
      res.status(400).json({
        error: {
          code: 'INVALID_FORMAT',
          message: 'Format must be either "csv" or "json"',
        },
      });
      return;
    }

    // Build WHERE clause dynamically (same as getAttendanceReport)
    const conditions: string[] = [];
    const params: any[] = [];

    if (startDate) {
      conditions.push('s.date >= ?');
      params.push(startDate);
    }

    if (endDate) {
      conditions.push('s.date <= ?');
      params.push(endDate);
    }

    if (employeeId) {
      conditions.push('s.employee_id = ?');
      params.push(Number(employeeId));
    }

    if (status) {
      conditions.push('s.status = ?');
      params.push(status);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get all data without pagination for export
    const dataQuery = `
      SELECT 
        s.id,
        s.employee_id,
        u.name as employee_name,
        s.date,
        s.check_in_time,
        s.check_out_time,
        s.status,
        s.work_hours
      FROM attendance_summaries s
      INNER JOIN users u ON s.employee_id = u.id
      ${whereClause}
      ORDER BY s.date DESC, s.employee_id ASC
    `;

    const [rows] = await pool.query<AttendanceSummaryRow[]>(dataQuery, params);

    // Transform database rows to API response format
    const data: AttendanceSummary[] = rows.map((row) => ({
      id: row.id,
      employeeId: row.employee_id,
      employeeName: row.employee_name,
      date: row.date,
      checkInTime: row.check_in_time,
      checkOutTime: row.check_out_time,
      status: row.status,
      workHours: Number(row.work_hours),
    }));

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `attendance-report-${timestamp}`;

    if (format === 'csv') {
      // Generate CSV using json2csv
      const parser = new Parser({
        fields: [
          { label: 'ID', value: 'id' },
          { label: 'Employee ID', value: 'employeeId' },
          { label: 'Employee Name', value: 'employeeName' },
          { label: 'Date', value: 'date' },
          { label: 'Check In Time', value: 'checkInTime' },
          { label: 'Check Out Time', value: 'checkOutTime' },
          { label: 'Status', value: 'status' },
          { label: 'Work Hours', value: 'workHours' },
        ],
      });

      const csv = parser.parse(data);

      // Set headers for CSV download
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
      
      logger.info('Attendance report exported as CSV', {
        filters: { startDate, endDate, employeeId, status },
        recordCount: data.length,
      });

      res.status(200).send(csv);
    } else if (format === 'json') {
      // Generate JSON file
      const jsonData = JSON.stringify(data, null, 2);

      // Set headers for JSON download
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
      
      logger.info('Attendance report exported as JSON', {
        filters: { startDate, endDate, employeeId, status },
        recordCount: data.length,
      });

      res.status(200).send(jsonData);
    }
  } catch (error) {
    logger.error('Failed to export attendance report', {
      error: (error as Error).message,
      stack: (error as Error).stack,
    });
    next(error);
  }
}
