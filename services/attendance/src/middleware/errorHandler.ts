import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
  path: string;
}

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class BusinessRuleError extends AppError {
  constructor(code: string, message: string) {
    super(400, code, message);
    this.name = 'BusinessRuleError';
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const timestamp = new Date().toISOString();
  const path = req.path;

  if (err instanceof AppError) {
    logger.warn('Application error occurred', {
      code: err.code,
      message: err.message,
      path,
      statusCode: err.statusCode,
    });

    const errorResponse: ErrorResponse = {
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
      timestamp,
      path,
    };

    res.status(err.statusCode).json(errorResponse);
  } else {
    logger.error('Unexpected error occurred', { path }, err);

    const errorResponse: ErrorResponse = {
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
      timestamp,
      path,
    };

    res.status(500).json(errorResponse);
  }
};
