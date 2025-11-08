import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/User.model';
import { comparePassword, hashPassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: 'employee' | 'manager' | 'admin';
}

interface UserPublic {
  id: number;
  email: string;
  name: string;
  role: 'employee' | 'manager' | 'admin';
}

interface LoginResponse {
  token: string;
  user: UserPublic;
}

interface RegisterResponse {
  token: string;
  user: UserPublic;
}

/**
 * Handle user login
 * POST /api/auth/login
 */
export async function login(
  req: Request<{}, {}, LoginRequest>,
  res: Response<LoginResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await UserModel.findByEmail(email);
    if (!user) {
      logger.warn('Login attempt with non-existent email', { email });
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      logger.warn('Login attempt with invalid password', { email });
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    // Generate JWT token
    const token = generateToken(user.id, user.email, user.role);

    logger.info('User logged in successfully', {
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Return token and user info (without password)
    res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Handle user registration
 * POST /api/auth/register
 */
export async function register(
  req: Request<{}, {}, RegisterRequest>,
  res: Response<RegisterResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password, name, role = 'employee' } = req.body;

    // Check if user already exists
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      logger.warn('Registration attempt with existing email', { email });
      throw new AppError(400, 'EMAIL_ALREADY_EXISTS', 'Email address is already registered');
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await UserModel.create(email, passwordHash, name, role);

    // Generate JWT token
    const token = generateToken(user.id, email, role);

    logger.info('User registered successfully', {
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Return token and user info
    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}
