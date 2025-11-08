/**
 * Attendance event for asynchronous processing via event queue
 */
export interface AttendanceEvent {
  eventId: string;
  employeeId: number;
  type: 'check-in' | 'check-out';
  timestamp: string;
}
