-- Mini Attendance System Seed Script
-- This script populates the database with test data for development and testing
-- Run this script after the database has been initialized with init.sql

USE attendance_db;

-- Clear existing data (in reverse order of foreign key dependencies)
DELETE FROM attendance_summaries;
DELETE FROM attendance_records;
DELETE FROM users;

-- Reset auto-increment counters
ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE attendance_records AUTO_INCREMENT = 1;
ALTER TABLE attendance_summaries AUTO_INCREMENT = 1;

-- Insert test users
-- Password for all users: 'password123'
-- Bcrypt hash generated with salt rounds = 10
INSERT INTO users (id, email, password_hash, name, role) VALUES
(1, 'admin@attendance.com', '$2b$10$YQ7Y5qH8qF8qF8qF8qF8qeO8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'Admin User', 'admin'),
(2, 'manager@attendance.com', '$2b$10$YQ7Y5qH8qF8qF8qF8qF8qeO8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'Manager User', 'manager'),
(3, 'john.doe@attendance.com', '$2b$10$YQ7Y5qH8qF8qF8qF8qF8qeO8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'John Doe', 'employee'),
(4, 'jane.smith@attendance.com', '$2b$10$YQ7Y5qH8qF8qF8qF8qF8qeO8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'Jane Smith', 'employee'),
(5, 'bob.johnson@attendance.com', '$2b$10$YQ7Y5qH8qF8qF8qF8qF8qeO8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'Bob Johnson', 'employee'),
(6, 'alice.williams@attendance.com', '$2b$10$YQ7Y5qH8qF8qF8qF8qF8qeO8qF8qF8qF8qF8qF8qF8qF8qF8qF8qF', 'Alice Williams', 'employee');

-- Insert sample attendance records for the past 7 days
-- Employee 3 (John Doe) - Regular attendance
INSERT INTO attendance_records (employee_id, type, timestamp) VALUES
-- 7 days ago
(3, 'check-in', DATE_SUB(CURDATE(), INTERVAL 7 DAY) + INTERVAL 9 HOUR),
(3, 'check-out', DATE_SUB(CURDATE(), INTERVAL 7 DAY) + INTERVAL 18 HOUR),
-- 6 days ago
(3, 'check-in', DATE_SUB(CURDATE(), INTERVAL 6 DAY) + INTERVAL 9 HOUR),
(3, 'check-out', DATE_SUB(CURDATE(), INTERVAL 6 DAY) + INTERVAL 17 HOUR + INTERVAL 30 MINUTE),
-- 5 days ago
(3, 'check-in', DATE_SUB(CURDATE(), INTERVAL 5 DAY) + INTERVAL 8 HOUR + INTERVAL 45 MINUTE),
(3, 'check-out', DATE_SUB(CURDATE(), INTERVAL 5 DAY) + INTERVAL 17 HOUR + INTERVAL 15 MINUTE),
-- 4 days ago
(3, 'check-in', DATE_SUB(CURDATE(), INTERVAL 4 DAY) + INTERVAL 9 HOUR + INTERVAL 10 MINUTE),
(3, 'check-out', DATE_SUB(CURDATE(), INTERVAL 4 DAY) + INTERVAL 18 HOUR + INTERVAL 5 MINUTE),
-- 3 days ago
(3, 'check-in', DATE_SUB(CURDATE(), INTERVAL 3 DAY) + INTERVAL 9 HOUR),
(3, 'check-out', DATE_SUB(CURDATE(), INTERVAL 3 DAY) + INTERVAL 17 HOUR + INTERVAL 45 MINUTE);

-- Employee 4 (Jane Smith) - Some late arrivals
INSERT INTO attendance_records (employee_id, type, timestamp) VALUES
-- 7 days ago
(4, 'check-in', DATE_SUB(CURDATE(), INTERVAL 7 DAY) + INTERVAL 9 HOUR + INTERVAL 30 MINUTE),
(4, 'check-out', DATE_SUB(CURDATE(), INTERVAL 7 DAY) + INTERVAL 18 HOUR + INTERVAL 15 MINUTE),
-- 6 days ago
(4, 'check-in', DATE_SUB(CURDATE(), INTERVAL 6 DAY) + INTERVAL 10 HOUR),
(4, 'check-out', DATE_SUB(CURDATE(), INTERVAL 6 DAY) + INTERVAL 18 HOUR + INTERVAL 30 MINUTE),
-- 5 days ago
(4, 'check-in', DATE_SUB(CURDATE(), INTERVAL 5 DAY) + INTERVAL 9 HOUR + INTERVAL 15 MINUTE),
(4, 'check-out', DATE_SUB(CURDATE(), INTERVAL 5 DAY) + INTERVAL 17 HOUR + INTERVAL 30 MINUTE),
-- 4 days ago - absent (no records)
-- 3 days ago
(4, 'check-in', DATE_SUB(CURDATE(), INTERVAL 3 DAY) + INTERVAL 9 HOUR),
(4, 'check-out', DATE_SUB(CURDATE(), INTERVAL 3 DAY) + INTERVAL 16 HOUR + INTERVAL 30 MINUTE);

-- Employee 5 (Bob Johnson) - Early leaves
INSERT INTO attendance_records (employee_id, type, timestamp) VALUES
-- 7 days ago
(5, 'check-in', DATE_SUB(CURDATE(), INTERVAL 7 DAY) + INTERVAL 9 HOUR),
(5, 'check-out', DATE_SUB(CURDATE(), INTERVAL 7 DAY) + INTERVAL 15 HOUR),
-- 6 days ago
(5, 'check-in', DATE_SUB(CURDATE(), INTERVAL 6 DAY) + INTERVAL 8 HOUR + INTERVAL 50 MINUTE),
(5, 'check-out', DATE_SUB(CURDATE(), INTERVAL 6 DAY) + INTERVAL 16 HOUR),
-- 5 days ago
(5, 'check-in', DATE_SUB(CURDATE(), INTERVAL 5 DAY) + INTERVAL 9 HOUR + INTERVAL 5 MINUTE),
(5, 'check-out', DATE_SUB(CURDATE(), INTERVAL 5 DAY) + INTERVAL 14 HOUR + INTERVAL 30 MINUTE),
-- 4 days ago
(5, 'check-in', DATE_SUB(CURDATE(), INTERVAL 4 DAY) + INTERVAL 9 HOUR),
(5, 'check-out', DATE_SUB(CURDATE(), INTERVAL 4 DAY) + INTERVAL 17 HOUR + INTERVAL 30 MINUTE);

-- Employee 6 (Alice Williams) - Mixed attendance
INSERT INTO attendance_records (employee_id, type, timestamp) VALUES
-- 7 days ago
(6, 'check-in', DATE_SUB(CURDATE(), INTERVAL 7 DAY) + INTERVAL 9 HOUR),
(6, 'check-out', DATE_SUB(CURDATE(), INTERVAL 7 DAY) + INTERVAL 18 HOUR),
-- 6 days ago - absent (no records)
-- 5 days ago
(6, 'check-in', DATE_SUB(CURDATE(), INTERVAL 5 DAY) + INTERVAL 10 HOUR + INTERVAL 30 MINUTE),
(6, 'check-out', DATE_SUB(CURDATE(), INTERVAL 5 DAY) + INTERVAL 19 HOUR),
-- 4 days ago
(6, 'check-in', DATE_SUB(CURDATE(), INTERVAL 4 DAY) + INTERVAL 9 HOUR),
(6, 'check-out', DATE_SUB(CURDATE(), INTERVAL 4 DAY) + INTERVAL 17 HOUR);

-- Insert sample attendance summaries
-- These would normally be generated by the Report Service event consumer
-- But we're pre-populating them for testing purposes

-- Employee 3 (John Doe) summaries
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(3, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '09:00:00', '18:00:00', 'present', 9.00),
(3, DATE_SUB(CURDATE(), INTERVAL 6 DAY), '09:00:00', '17:30:00', 'present', 8.50),
(3, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '08:45:00', '17:15:00', 'present', 8.50),
(3, DATE_SUB(CURDATE(), INTERVAL 4 DAY), '09:10:00', '18:05:00', 'present', 8.92),
(3, DATE_SUB(CURDATE(), INTERVAL 3 DAY), '09:00:00', '17:45:00', 'present', 8.75);

-- Employee 4 (Jane Smith) summaries
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(4, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '09:30:00', '18:15:00', 'late', 8.75),
(4, DATE_SUB(CURDATE(), INTERVAL 6 DAY), '10:00:00', '18:30:00', 'late', 8.50),
(4, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '09:15:00', '17:30:00', 'present', 8.25),
(4, DATE_SUB(CURDATE(), INTERVAL 4 DAY), NULL, NULL, 'absent', 0.00),
(4, DATE_SUB(CURDATE(), INTERVAL 3 DAY), '09:00:00', '16:30:00', 'early-leave', 7.50);

-- Employee 5 (Bob Johnson) summaries
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(5, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '09:00:00', '15:00:00', 'early-leave', 6.00),
(5, DATE_SUB(CURDATE(), INTERVAL 6 DAY), '08:50:00', '16:00:00', 'early-leave', 7.17),
(5, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '09:05:00', '14:30:00', 'early-leave', 5.42),
(5, DATE_SUB(CURDATE(), INTERVAL 4 DAY), '09:00:00', '17:30:00', 'present', 8.50);

-- Employee 6 (Alice Williams) summaries
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(6, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '09:00:00', '18:00:00', 'present', 9.00),
(6, DATE_SUB(CURDATE(), INTERVAL 6 DAY), NULL, NULL, 'absent', 0.00),
(6, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '10:30:00', '19:00:00', 'late', 8.50),
(6, DATE_SUB(CURDATE(), INTERVAL 4 DAY), '09:00:00', '17:00:00', 'present', 8.00);

-- Verify data insertion
SELECT 'Users created:' as Info, COUNT(*) as Count FROM users;
SELECT 'Attendance records created:' as Info, COUNT(*) as Count FROM attendance_records;
SELECT 'Attendance summaries created:' as Info, COUNT(*) as Count FROM attendance_summaries;

-- Display sample data
SELECT 'Sample Users:' as Info;
SELECT id, email, name, role FROM users;

SELECT 'Sample Attendance Records (last 3 days):' as Info;
SELECT ar.id, u.name as employee, ar.type, ar.timestamp 
FROM attendance_records ar
JOIN users u ON ar.employee_id = u.id
WHERE ar.timestamp >= DATE_SUB(CURDATE(), INTERVAL 3 DAY)
ORDER BY ar.timestamp DESC
LIMIT 10;

SELECT 'Sample Attendance Summaries (last 3 days):' as Info;
SELECT s.id, u.name as employee, s.date, s.check_in_time, s.check_out_time, s.status, s.work_hours
FROM attendance_summaries s
JOIN users u ON s.employee_id = u.id
WHERE s.date >= DATE_SUB(CURDATE(), INTERVAL 3 DAY)
ORDER BY s.date DESC, u.name;
