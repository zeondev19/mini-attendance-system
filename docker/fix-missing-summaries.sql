-- Fix Missing Attendance Summaries
-- This script fills in missing attendance summaries based on attendance records

USE attendance_db;

-- Employee 3 missing summaries
-- Nov 6: has check-out only (from Nov 5 late night)
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(3, '2025-11-06', NULL, '08:45:00', 'early-leave', 0.00);

-- Nov 7-10: absent (no records)
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(3, '2025-11-07', NULL, NULL, 'absent', 0.00),
(3, '2025-11-08', NULL, NULL, 'absent', 0.00),
(3, '2025-11-09', NULL, NULL, 'absent', 0.00),
(3, '2025-11-10', NULL, NULL, 'absent', 0.00);

-- Nov 12: has check-in only (current day, incomplete)
-- Will be updated by event consumer when check-out happens

-- Employee 4 missing summaries
-- Nov 6-7: absent
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(4, '2025-11-06', NULL, NULL, 'absent', 0.00),
(4, '2025-11-07', NULL, NULL, 'absent', 0.00);

-- Nov 9-12: absent
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(4, '2025-11-09', NULL, NULL, 'absent', 0.00),
(4, '2025-11-10', NULL, NULL, 'absent', 0.00),
(4, '2025-11-11', NULL, NULL, 'absent', 0.00),
(4, '2025-11-12', NULL, NULL, 'absent', 0.00);

-- Employee 5 missing summaries
-- Nov 5: has check-out only
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(5, '2025-11-05', NULL, '08:30:00', 'early-leave', 0.00);

-- Nov 6-12: absent
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(5, '2025-11-06', NULL, NULL, 'absent', 0.00),
(5, '2025-11-07', NULL, NULL, 'absent', 0.00),
(5, '2025-11-08', NULL, NULL, 'absent', 0.00),
(5, '2025-11-09', NULL, NULL, 'absent', 0.00),
(5, '2025-11-10', NULL, NULL, 'absent', 0.00),
(5, '2025-11-11', NULL, NULL, 'absent', 0.00),
(5, '2025-11-12', NULL, NULL, 'absent', 0.00);

-- Employee 6 missing summaries
-- Nov 5: has check-out only
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(6, '2025-11-05', NULL, '08:00:00', 'early-leave', 0.00);

-- Nov 6-12: absent
INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES
(6, '2025-11-06', NULL, NULL, 'absent', 0.00),
(6, '2025-11-07', NULL, NULL, 'absent', 0.00),
(6, '2025-11-08', NULL, NULL, 'absent', 0.00),
(6, '2025-11-09', NULL, NULL, 'absent', 0.00),
(6, '2025-11-10', NULL, NULL, 'absent', 0.00),
(6, '2025-11-11', NULL, NULL, 'absent', 0.00),
(6, '2025-11-12', NULL, NULL, 'absent', 0.00);

-- Verify the fix
SELECT 'Attendance summaries after fix:' as Info;
SELECT employee_id, COUNT(*) as summary_count, MIN(date) as earliest, MAX(date) as latest 
FROM attendance_summaries 
GROUP BY employee_id 
ORDER BY employee_id;

SELECT 'All summaries by employee:' as Info;
SELECT employee_id, date, check_in_time, check_out_time, status, work_hours
FROM attendance_summaries
ORDER BY employee_id, date;
