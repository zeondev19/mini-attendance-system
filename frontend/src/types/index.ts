// User types
export interface User {
  id: number;
  email: string;
  name: string;
  role: 'employee' | 'manager' | 'admin';
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// Attendance types
export interface AttendanceRecord {
  id: number;
  employeeId: number;
  type: 'check-in' | 'check-out';
  timestamp: string;
}

export interface AttendanceStatus {
  employeeId: number;
  currentStatus: 'checked-in' | 'checked-out';
  lastEvent: {
    type: 'check-in' | 'check-out';
    timestamp: string;
  };
}

// Report types
export interface AttendanceSummary {
  employeeId: number;
  employeeName: string;
  date: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: 'present' | 'late' | 'early-leave' | 'absent';
  workHours: number;
}

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  employeeId?: number;
  status?: 'present' | 'late' | 'early-leave' | 'absent';
  page?: number;
  limit?: number;
}

export interface ReportResponse {
  data: AttendanceSummary[];
  pagination: {
    total: number;
    page: number;
    limit: number;
  };
}

// Error types
export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
  path: string;
}
