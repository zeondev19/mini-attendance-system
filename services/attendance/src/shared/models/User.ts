/**
 * User model representing system users (employees, managers, admins)
 */
export interface User {
  id: number;
  email: string;
  name: string;
  role: 'employee' | 'manager' | 'admin';
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * User without sensitive information (for API responses)
 */
export interface UserPublic {
  id: number;
  email: string;
  name: string;
  role: 'employee' | 'manager' | 'admin';
}
