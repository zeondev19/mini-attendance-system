/**
 * Attendance record representing a check-in or check-out event
 */
export interface AttendanceRecord {
  id: number;
  employeeId: number;
  type: 'check-in' | 'check-out';
  timestamp: Date;
  createdAt?: Date;
}

/**
 * Attendance status for an employee
 */
export interface AttendanceStatus {
  employeeId: number;
  currentStatus: 'checked-in' | 'checked-out';
  lastEvent: {
    type: 'check-in' | 'check-out';
    timestamp: string;
  };
}
