import { Router } from 'express';
import { authenticateJWT } from '../shared/middleware/auth.middleware';
import { checkIn, checkOut, getStatus } from '../controllers/attendance.controller';

const router = Router();

/**
 * Attendance Routes
 * All routes require JWT authentication
 */

/**
 * @swagger
 * /api/attendance/check-in:
 *   post:
 *     summary: Record employee check-in
 *     description: Record a check-in event for the authenticated employee. Employee ID is extracted from JWT token.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Check-in recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AttendanceRecord'
 *       400:
 *         description: Business rule violation (e.g., already checked-in)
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
router.post('/check-in', authenticateJWT, checkIn);

/**
 * @swagger
 * /api/attendance/check-out:
 *   post:
 *     summary: Record employee check-out
 *     description: Record a check-out event for the authenticated employee. Employee ID is extracted from JWT token.
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Check-out recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AttendanceRecord'
 *       400:
 *         description: Business rule violation (e.g., not checked-in)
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
router.post('/check-out', authenticateJWT, checkOut);

/**
 * @swagger
 * /api/attendance/status/{employeeId}:
 *   get:
 *     summary: Get employee attendance status
 *     description: Retrieve the current attendance status for a specific employee
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: employeeId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Employee ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Current attendance status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AttendanceStatus'
 *       401:
 *         description: Unauthorized - Invalid or missing JWT token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Employee not found or no attendance records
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
router.get('/status/:employeeId', authenticateJWT, getStatus);

export default router;
