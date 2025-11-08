/**
 * Attendance summary for reporting purposes
 */
export interface AttendanceSummary {
  id: number;
  employeeId: number;
  employeeName: string;
  date: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: 'present' | 'late' | 'early-leave' | 'absent';
  workHours: number;
  createdAt?: Date;
  updatedAt?: Date;
}
