import pool from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

interface User {
  id: number;
  email: string;
  name: string;
  role: 'employee' | 'manager' | 'admin';
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserRow extends RowDataPacket {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  role: 'employee' | 'manager' | 'admin';
  created_at: Date;
  updated_at: Date;
}

export class UserModel {
  /**
   * Find user by email address
   * @param email - User's email address
   * @returns User object with password hash, or null if not found
   */
  static async findByEmail(email: string): Promise<(User & { passwordHash: string }) | null> {
    const [rows] = await pool.query<UserRow[]>(
      'SELECT id, email, password_hash, name, role, created_at, updated_at FROM users WHERE email = ?',
      [email]
    );

    if (rows.length === 0) {
      return null;
    }

    const row = rows[0];
    return {
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      name: row.name,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * Create a new user
   * @param email - User's email address
   * @param passwordHash - Hashed password
   * @param name - User's full name
   * @param role - User's role (default: 'employee')
   * @returns Created user object
   */
  static async create(
    email: string,
    passwordHash: string,
    name: string,
    role: 'employee' | 'manager' | 'admin' = 'employee'
  ): Promise<User> {
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
      [email, passwordHash, name, role]
    );

    const [rows] = await pool.query<UserRow[]>(
      'SELECT id, email, name, role, created_at, updated_at FROM users WHERE id = ?',
      [result.insertId]
    );

    const row = rows[0];
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
