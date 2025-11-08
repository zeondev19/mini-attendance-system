import { UserPublic } from '../models/User';

/**
 * Authentication API request/response types
 */

// POST /api/auth/login
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: UserPublic;
}

// POST /api/auth/register
export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: 'employee' | 'manager' | 'admin';
}

export interface RegisterResponse {
  token: string;
  user: UserPublic;
}

// JWT Token Payload
export interface JWTPayload {
  userId: number;
  email: string;
  role: 'employee' | 'manager' | 'admin';
  iat?: number;
  exp?: number;
}
