import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWTPayload } from '../api/auth.types';
import { AuthenticationError, ErrorCode } from '../errors/ErrorTypes';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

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
 * Verify and decode a JWT token
 * @param token - JWT token string
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 */
function verifyToken(token: string): JWTPayload {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
}

/**
 * JWT Authentication Middleware
 * Verifies JWT token from Authorization header and attaches user info to request
 * 
 * Usage:
 * ```typescript
 * import { authenticateJWT, AuthenticatedRequest } from '@attendance-system/shared';
 * 
 * app.get('/protected', authenticateJWT, (req: AuthenticatedRequest, res) => {
 *   const userId = req.user?.userId;
 *   // ... handle request
 * });
 * ```
 * 
 * @param req - Express request object
 * @param _res - Express response object (unused)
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
      throw new AuthenticationError(
        ErrorCode.MISSING_TOKEN,
        'Authorization header is required'
      );
    }

    // Check if header follows "Bearer <token>" format
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw new AuthenticationError(
        ErrorCode.INVALID_TOKEN,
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

    next();
  } catch (error: any) {
    // Handle JWT-specific errors
    if (error.name === 'TokenExpiredError') {
      return next(
        new AuthenticationError(
          ErrorCode.EXPIRED_TOKEN,
          'Token has expired. Please login again.'
        )
      );
    }

    if (error.name === 'JsonWebTokenError') {
      return next(
        new AuthenticationError(
          ErrorCode.INVALID_TOKEN,
          'Invalid token. Please login again.'
        )
      );
    }

    // If it's already an AuthenticationError, pass it through
    if (error instanceof AuthenticationError) {
      return next(error);
    }

    // Handle unexpected errors
    next(
      new AuthenticationError(
        ErrorCode.INVALID_TOKEN,
        'Authentication failed'
      )
    );
  }
};
