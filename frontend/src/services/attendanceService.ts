import api from '../utils/api';
import { AttendanceRecord, AttendanceStatus } from '../types';

export const attendanceService = {
  // Check-in
  checkIn: async (): Promise<AttendanceRecord> => {
    const response = await api.post<AttendanceRecord>('/attendance/check-in');
    return response.data;
  },

  // Check-out
  checkOut: async (): Promise<AttendanceRecord> => {
    const response = await api.post<AttendanceRecord>('/attendance/check-out');
    return response.data;
  },

  // Get attendance status
  getStatus: async (employeeId: number): Promise<AttendanceStatus> => {
    const response = await api.get<AttendanceStatus>(`/attendance/status/${employeeId}`);
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/attendance/health');
    return response.data;
  },
};
