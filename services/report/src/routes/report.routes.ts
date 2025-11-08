import { Router } from 'express';
import { getAttendanceReport, exportAttendanceReport } from '../controllers/report.controller';
import { authenticateJWT } from '../shared/middleware/auth.middleware';
import { validateReportQuery } from '../validators/report.validator';

const router = Router();

/**
 * @swagger
 * /api/reports/attendance:
 *   get:
 *     summary: Get attendance report
 *     description: Retrieve attendance report with optional filtering by date range, employee, and status. Supports pagination.
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for filtering (ISO format)
 *         example: '2025-11-01'
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for filtering (ISO format)
 *         example: '2025-11-30'
 *       - in: query
 *         name: employeeId
 *         schema:
 *           type: integer
 *         description: Filter by specific employee ID
 *         example: 1
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [present, late, early-leave, absent]
 *         description: Filter by attendance status
 *         example: 'present'
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of records per page
 *         example: 10
 *     responses:
 *       200:
 *         description: Attendance report retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReportResponse'
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing JWT token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/attendance', authenticateJWT, validateReportQuery, getAttendanceReport);

/**
 * @swagger
 * /api/reports/attendance/export:
 *   get:
 *     summary: Export attendance report
 *     description: Export attendance report as CSV or JSON file with optional filtering
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         required: true
 *         schema:
 *           type: string
 *           enum: [csv, json]
 *         description: Export format
 *         example: 'csv'
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for filtering (ISO format)
 *         example: '2025-11-01'
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for filtering (ISO format)
 *         example: '2025-11-30'
 *       - in: query
 *         name: employeeId
 *         schema:
 *           type: integer
 *         description: Filter by specific employee ID
 *         example: 1
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [present, late, early-leave, absent]
 *         description: Filter by attendance status
 *         example: 'present'
 *     responses:
 *       200:
 *         description: Report file downloaded successfully
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/AttendanceSummary'
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - Invalid or missing JWT token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/attendance/export', authenticateJWT, validateReportQuery, exportAttendanceReport);

export default router;
