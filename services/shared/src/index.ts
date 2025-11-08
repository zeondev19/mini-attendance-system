/**
 * Shared TypeScript types for Attendance System
 * Export all models, API types, and error types
 */

// Models
export * from './models/User';
export * from './models/AttendanceRecord';
export * from './models/AttendanceEvent';
export * from './models/AttendanceSummary';

// API Types
export * from './api/auth.types';
export * from './api/attendance.types';
export * from './api/report.types';
export * from './api/health.types';

// Error Types
export * from './errors/ErrorTypes';
export * from './errors/HttpStatusCodes';

// Middleware
export * from './middleware/auth.middleware';
