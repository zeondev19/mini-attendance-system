import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';

/**
 * Validate login request body
 */
export function validateLogin(req: Request, _res: Response, next: NextFunction): void {
  const { email, password } = req.body;

  const errors: string[] = [];

  if (!email) {
    errors.push('Email is required');
  } else if (typeof email !== 'string') {
    errors.push('Email must be a string');
  } else if (!isValidEmail(email)) {
    errors.push('Email must be a valid email address');
  }

  if (!password) {
    errors.push('Password is required');
  } else if (typeof password !== 'string') {
    errors.push('Password must be a string');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    const error = new AppError(400, 'VALIDATION_ERROR', 'Validation failed', { errors });
    next(error);
    return;
  }

  next();
}

/**
 * Validate register request body
 */
export function validateRegister(req: Request, _res: Response, next: NextFunction): void {
  const { email, password, name, role } = req.body;

  const errors: string[] = [];

  if (!email) {
    errors.push('Email is required');
  } else if (typeof email !== 'string') {
    errors.push('Email must be a string');
  } else if (!isValidEmail(email)) {
    errors.push('Email must be a valid email address');
  }

  if (!password) {
    errors.push('Password is required');
  } else if (typeof password !== 'string') {
    errors.push('Password must be a string');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (!name) {
    errors.push('Name is required');
  } else if (typeof name !== 'string') {
    errors.push('Name must be a string');
  } else if (name.trim().length === 0) {
    errors.push('Name cannot be empty');
  }

  if (role !== undefined) {
    const validRoles = ['employee', 'manager', 'admin'];
    if (!validRoles.includes(role)) {
      errors.push('Role must be one of: employee, manager, admin');
    }
  }

  if (errors.length > 0) {
    const error = new AppError(400, 'VALIDATION_ERROR', 'Validation failed', { errors });
    next(error);
    return;
  }

  next();
}

/**
 * Simple email validation
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
