/**
 * Error types and status codes
 */

export enum ErrorCode {
  // Authentication errors (401)
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  INVALID_TOKEN = 'INVALID_TOKEN',
  EXPIRED_TOKEN = 'EXPIRED_TOKEN',
  MISSING_TOKEN = 'MISSING_TOKEN',
  
  // Authorization errors (403)
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  
  // Business rule errors (400)
  DOUBLE_CHECKIN_NOT_ALLOWED = 'DOUBLE_CHECKIN_NOT_ALLOWED',
  CHECKOUT_WITHOUT_CHECKIN = 'CHECKOUT_WITHOUT_CHECKIN',
  INVALID_REQUEST = 'INVALID_REQUEST',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  
  // Resource errors (404)
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  RECORD_NOT_FOUND = 'RECORD_NOT_FOUND',
  
  // Server errors (500)
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  CACHE_ERROR = 'CACHE_ERROR',
  QUEUE_ERROR = 'QUEUE_ERROR',
}

export interface ErrorResponse {
  error: {
    code: ErrorCode | string;
    message: string;
    details?: any;
  };
  timestamp: string;
  path: string;
}

export class AppError extends Error {
  constructor(
    public code: ErrorCode | string,
    public message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
    if (typeof (Error as any).captureStackTrace === 'function') {
      (Error as any).captureStackTrace(this, this.constructor);
    }
  }
}

export class AuthenticationError extends AppError {
  constructor(code: ErrorCode, message: string, details?: any) {
    super(code, message, 401, details);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(code: ErrorCode, message: string, details?: any) {
    super(code, message, 403, details);
    this.name = 'AuthorizationError';
  }
}

export class BusinessRuleError extends AppError {
  constructor(code: ErrorCode, message: string, details?: any) {
    super(code, message, 400, details);
    this.name = 'BusinessRuleError';
  }
}

export class NotFoundError extends AppError {
  constructor(code: ErrorCode, message: string, details?: any) {
    super(code, message, 404, details);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(ErrorCode.VALIDATION_ERROR, message, 400, details);
    this.name = 'ValidationError';
  }
}
