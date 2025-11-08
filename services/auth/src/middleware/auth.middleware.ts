import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { AppError } from './errorHandler';
import { logger } from '../utils/logger';

/**
 * Extended Request interface with authenticated user information
 */
export interface AuthenticatedRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: 'employee' | 'manager' | 'admin';
  };
}

/**
 * JWT Authentication Middleware
 * Verifies JWT token from Authorization header and attaches user info to request
 * 
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const authenticateJWT = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError(
        401,
        'MISSING_TOKEN',
        'Authorization header is required'
      );
    }

    // Check if header follows "Bearer <token>" format
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw new AppError(
        401,
        'INVALID_TOKEN_FORMAT',
        'Authorization header must be in format: Bearer <token>'
      );
    }

    const token = parts[1];

    // Verify and decode token
    const decoded = verifyToken(token);

    // Attach user information to request object
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    logger.debug('JWT authentication successful', {
      userId: decoded.userId,
      email: decoded.email,
      path: req.path,
    });

    next();
  } catch (error: any) {
    // Handle JWT-specific errors
    if (error.name === 'TokenExpiredError') {
      logger.warn('Expired token used', {
        path: req.path,
        expiredAt: error.expiredAt,
      });

      return next(
        new AppError(
          401,
          'TOKEN_EXPIRED',
          'Token has expired. Please login again.'
        )
      );
    }

    if (error.name === 'JsonWebTokenError') {
      logger.warn('Invalid token used', {
        path: req.path,
        message: error.message,
      });

      return next(
        new AppError(
          401,
          'INVALID_TOKEN',
          'Invalid token. Please login again.'
        )
      );
    }

    // If it's already an AppError, pass it through
    if (error instanceof AppError) {
      return next(error);
    }

    // Handle unexpected errors
    logger.error('Unexpected error in JWT authentication', { path: req.path }, error);
    next(
      new AppError(
        401,
        'AUTHENTICATION_FAILED',
        'Authentication failed'
      )
    );
  }
};
