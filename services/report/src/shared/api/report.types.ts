import { AttendanceSummary } from '../models/AttendanceSummary';

// Re-export AttendanceSummary for convenience
export { AttendanceSummary };

/**
 * Report API request/response types
 */

// GET /api/reports/attendance
export interface GetAttendanceReportRequest {
  startDate?: string;  // ISO date format
  endDate?: string;    // ISO date format
  employeeId?: number;
  status?: 'present' | 'late' | 'early-leave' | 'absent';
  page?: number;
  limit?: number;
}

export interface GetAttendanceReportResponse {
  data: AttendanceSummary[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// GET /api/reports/attendance/export
export interface ExportAttendanceReportRequest extends GetAttendanceReportRequest {
  format?: 'csv' | 'json';
}

// Export response is a file download (handled by Content-Type headers)
