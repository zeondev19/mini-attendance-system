import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRATION = '24h';

interface JWTPayload {
  userId: number;
  email: string;
  role: 'employee' | 'manager' | 'admin';
  iat?: number;
  exp?: number;
}

/**
 * Generate a JWT token for a user
 * @param userId - User's ID
 * @param email - User's email
 * @param role - User's role
 * @returns JWT token string
 */
export function generateToken(
  userId: number,
  email: string,
  role: 'employee' | 'manager' | 'admin'
): string {
  const payload: JWTPayload = {
    userId,
    email,
    role,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRATION,
  });
}

/**
 * Verify and decode a JWT token
 * @param token - JWT token string
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 */
export function verifyToken(token: string): JWTPayload {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
}
