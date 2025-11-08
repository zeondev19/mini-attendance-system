import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/**
 * Validate query parameters for attendance report endpoints
 */
export function validateReportQuery(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const { startDate, endDate, employeeId, status, page, limit, format } = req.query;

  const errors: string[] = [];

  // Validate date format (YYYY-MM-DD)
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

  if (startDate && typeof startDate === 'string' && !dateRegex.test(startDate)) {
    errors.push('startDate must be in YYYY-MM-DD format');
  }

  if (endDate && typeof endDate === 'string' && !dateRegex.test(endDate)) {
    errors.push('endDate must be in YYYY-MM-DD format');
  }

  // Validate date range
  if (startDate && endDate && typeof startDate === 'string' && typeof endDate === 'string') {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start > end) {
      errors.push('startDate must be before or equal to endDate');
    }
  }

  // Validate employeeId (must be a positive integer)
  if (employeeId) {
    const empId = Number(employeeId);
    if (isNaN(empId) || empId <= 0 || !Number.isInteger(empId)) {
      errors.push('employeeId must be a positive integer');
    }
  }

  // Validate status (must be one of the allowed values)
  const validStatuses = ['present', 'late', 'early-leave', 'absent'];
  if (status && typeof status === 'string' && !validStatuses.includes(status)) {
    errors.push(`status must be one of: ${validStatuses.join(', ')}`);
  }

  // Validate page (must be a positive integer)
  if (page) {
    const pageNum = Number(page);
    if (isNaN(pageNum) || pageNum <= 0 || !Number.isInteger(pageNum)) {
      errors.push('page must be a positive integer');
    }
  }

  // Validate limit (must be a positive integer, max 100)
  if (limit) {
    const limitNum = Number(limit);
    if (isNaN(limitNum) || limitNum <= 0 || !Number.isInteger(limitNum)) {
      errors.push('limit must be a positive integer');
    } else if (limitNum > 100) {
      errors.push('limit must not exceed 100');
    }
  }

  // Validate format for export endpoint
  if (format && typeof format === 'string' && format !== 'csv' && format !== 'json') {
    errors.push('format must be either "csv" or "json"');
  }

  // If there are validation errors, return 400
  if (errors.length > 0) {
    logger.warn('Report query validation failed', {
      errors,
      query: req.query,
    });

    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid query parameters',
        details: errors,
      },
      timestamp: new Date().toISOString(),
      path: req.path,
    });
    return;
  }

  // Validation passed, proceed to next middleware
  next();
}
