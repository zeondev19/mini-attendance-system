-- Mini Attendance System Database Schema
-- This script initializes the database with all required tables

USE attendance_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role ENUM('employee', 'manager', 'admin') DEFAULT 'employee',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attendance records table
CREATE TABLE IF NOT EXISTS attendance_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employee_id INT NOT NULL,
  type ENUM('check-in', 'check-out') NOT NULL,
  timestamp TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_employee_timestamp (employee_id, timestamp),
  INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attendance summaries table (for reports)
CREATE TABLE IF NOT EXISTS attendance_summaries (
  id INT PRIMARY KEY AUTO_INCREMENT,
  employee_id INT NOT NULL,
  date DATE NOT NULL,
  check_in_time TIME,
  check_out_time TIME,
  status ENUM('present', 'late', 'early-leave', 'absent') DEFAULT 'absent',
  work_hours DECIMAL(4,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_employee_date (employee_id, date),
  INDEX idx_date (date),
  INDEX idx_status (status),
  INDEX idx_employee_date (employee_id, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample users for testing
-- Password for all users: 'password123' (hashed with bcrypt)
INSERT INTO users (email, password_hash, name, role) VALUES
('admin@attendance.com', '$2b$10$rZ5qH8qF8qF8qF8qF8qF8.O8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'Admin User', 'admin'),
('manager@attendance.com', '$2b$10$rZ5qH8qF8qF8qF8qF8qF8.O8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'Manager User', 'manager'),
('john.doe@attendance.com', '$2b$10$rZ5qH8qF8qF8qF8qF8qF8.O8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'John Doe', 'employee'),
('jane.smith@attendance.com', '$2b$10$rZ5qH8qF8qF8qF8qF8qF8.O8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'Jane Smith', 'employee')
ON DUPLICATE KEY UPDATE email=email;

-- Note: The password hashes above are placeholders
-- They will be replaced with actual bcrypt hashes when the auth service is implemented
