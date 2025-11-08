import { AttendanceStatus } from '../models/AttendanceRecord';

// Re-export AttendanceStatus for convenience
export { AttendanceStatus };

/**
 * Attendance API request/response types
 */

// POST /api/attendance/check-in
export interface CheckInRequest {
  // employeeId extracted from JWT token
}

export interface CheckInResponse {
  id: number;
  employeeId: number;
  type: 'check-in';
  timestamp: string;
}

// POST /api/attendance/check-out
export interface CheckOutRequest {
  // employeeId extracted from JWT token
}

export interface CheckOutResponse {
  id: number;
  employeeId: number;
  type: 'check-out';
  timestamp: string;
}

// GET /api/attendance/status/:employeeId
export interface GetStatusResponse extends AttendanceStatus {}
