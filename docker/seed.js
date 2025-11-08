#!/usr/bin/env node

/**
 * Database Seed Script
 *
 * This script populates the attendance database with test data.
 * It generates proper bcrypt password hashes and creates realistic attendance data.
 *
 * Usage:
 *   node docker/seed.js
 *
 * Environment Variables:
 *   DB_HOST - Database host (default: localhost)
 *   DB_PORT - Database port (default: 3306)
 *   DB_NAME - Database name (default: attendance_db)
 *   DB_USER - Database user (default: root)
 *   DB_PASSWORD - Database password (default: rootpassword)
 */

const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");

// Configuration
const config = {
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "rootpassword",
  database: process.env.DB_NAME || "attendance_db",
};

const SALT_ROUNDS = 10;
const DEFAULT_PASSWORD = "password123";

// Test users data
const users = [
  { email: "admin@attendance.com", name: "Admin User", role: "admin" },
  { email: "manager@attendance.com", name: "Manager User", role: "manager" },
  { email: "john.doe@attendance.com", name: "John Doe", role: "employee" },
  { email: "jane.smith@attendance.com", name: "Jane Smith", role: "employee" },
  {
    email: "bob.johnson@attendance.com",
    name: "Bob Johnson",
    role: "employee",
  },
  {
    email: "alice.williams@attendance.com",
    name: "Alice Williams",
    role: "employee",
  },
];

/**
 * Generate attendance records for an employee
 */
function generateAttendanceRecords(
  employeeId,
  daysAgo,
  checkInHour,
  checkInMinute,
  checkOutHour,
  checkOutMinute
) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(0, 0, 0, 0);

  const checkIn = new Date(date);
  checkIn.setHours(checkInHour, checkInMinute, 0, 0);

  const checkOut = new Date(date);
  checkOut.setHours(checkOutHour, checkOutMinute, 0, 0);

  return [
    { employee_id: employeeId, type: "check-in", timestamp: checkIn },
    { employee_id: employeeId, type: "check-out", timestamp: checkOut },
  ];
}

/**
 * Calculate work hours between check-in and check-out times
 */
function calculateWorkHours(checkInTime, checkOutTime) {
  if (!checkInTime || !checkOutTime) return 0;

  const [inHour, inMinute] = checkInTime.split(":").map(Number);
  const [outHour, outMinute] = checkOutTime.split(":").map(Number);

  const inMinutes = inHour * 60 + inMinute;
  const outMinutes = outHour * 60 + outMinute;

  return ((outMinutes - inMinutes) / 60).toFixed(2);
}

/**
 * Determine attendance status based on check-in time
 */
function determineStatus(checkInTime, checkOutTime) {
  if (!checkInTime || !checkOutTime) return "absent";

  const [inHour, inMinute] = checkInTime.split(":").map(Number);
  const [outHour, outMinute] = checkOutTime.split(":").map(Number);

  const workHours = calculateWorkHours(checkInTime, checkOutTime);

  // Late if check-in after 9:15 AM
  if (inHour > 9 || (inHour === 9 && inMinute > 15)) {
    return "late";
  }

  // Early leave if check-out before 5:00 PM or work hours < 8
  if (outHour < 17 || workHours < 8) {
    return "early-leave";
  }

  return "present";
}

/**
 * Main seed function
 */
async function seed() {
  let connection;

  try {
    console.log("🌱 Starting database seed...\n");
    console.log("Connecting to database:", {
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
    });

    // Create connection
    connection = await mysql.createConnection(config);
    console.log("✅ Connected to database\n");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await connection.execute("DELETE FROM attendance_summaries");
    await connection.execute("DELETE FROM attendance_records");
    await connection.execute("DELETE FROM users");
    await connection.execute("ALTER TABLE users AUTO_INCREMENT = 1");
    await connection.execute(
      "ALTER TABLE attendance_records AUTO_INCREMENT = 1"
    );
    await connection.execute(
      "ALTER TABLE attendance_summaries AUTO_INCREMENT = 1"
    );
    console.log("✅ Existing data cleared\n");

    // Insert users
    console.log("👥 Creating test users...");
    const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, SALT_ROUNDS);

    const userIds = [];
    for (const user of users) {
      const [result] = await connection.execute(
        "INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)",
        [user.email, passwordHash, user.name, user.role]
      );
      userIds.push(result.insertId);
      console.log(`  ✓ Created user: ${user.name} (${user.email})`);
    }
    console.log(`✅ Created ${users.length} users\n`);

    // Generate attendance records
    console.log("📝 Creating attendance records...");
    const attendanceRecords = [];

    // Employee 3 (John Doe) - Regular attendance
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[2], 7, 9, 0, 18, 0)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[2], 6, 9, 0, 17, 30)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[2], 5, 8, 45, 17, 15)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[2], 4, 9, 10, 18, 5)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[2], 3, 9, 0, 17, 45)
    );

    // Employee 4 (Jane Smith) - Some late arrivals
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[3], 7, 9, 30, 18, 15)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[3], 6, 10, 0, 18, 30)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[3], 5, 9, 15, 17, 30)
    );
    // Day 4 - absent (no records)
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[3], 3, 9, 0, 16, 30)
    );

    // Employee 5 (Bob Johnson) - Early leaves
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[4], 7, 9, 0, 15, 0)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[4], 6, 8, 50, 16, 0)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[4], 5, 9, 5, 14, 30)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[4], 4, 9, 0, 17, 30)
    );

    // Employee 6 (Alice Williams) - Mixed attendance
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[5], 7, 9, 0, 18, 0)
    );
    // Day 6 - absent (no records)
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[5], 5, 10, 30, 19, 0)
    );
    attendanceRecords.push(
      ...generateAttendanceRecords(userIds[5], 4, 9, 0, 17, 0)
    );

    for (const record of attendanceRecords) {
      await connection.execute(
        "INSERT INTO attendance_records (employee_id, type, timestamp) VALUES (?, ?, ?)",
        [record.employee_id, record.type, record.timestamp]
      );
    }
    console.log(`✅ Created ${attendanceRecords.length} attendance records\n`);

    // Generate attendance summaries
    console.log("📊 Creating attendance summaries...");
    const summaries = [
      // John Doe
      {
        employee_id: userIds[2],
        daysAgo: 7,
        checkIn: "09:00:00",
        checkOut: "18:00:00",
      },
      {
        employee_id: userIds[2],
        daysAgo: 6,
        checkIn: "09:00:00",
        checkOut: "17:30:00",
      },
      {
        employee_id: userIds[2],
        daysAgo: 5,
        checkIn: "08:45:00",
        checkOut: "17:15:00",
      },
      {
        employee_id: userIds[2],
        daysAgo: 4,
        checkIn: "09:10:00",
        checkOut: "18:05:00",
      },
      {
        employee_id: userIds[2],
        daysAgo: 3,
        checkIn: "09:00:00",
        checkOut: "17:45:00",
      },

      // Jane Smith
      {
        employee_id: userIds[3],
        daysAgo: 7,
        checkIn: "09:30:00",
        checkOut: "18:15:00",
      },
      {
        employee_id: userIds[3],
        daysAgo: 6,
        checkIn: "10:00:00",
        checkOut: "18:30:00",
      },
      {
        employee_id: userIds[3],
        daysAgo: 5,
        checkIn: "09:15:00",
        checkOut: "17:30:00",
      },
      { employee_id: userIds[3], daysAgo: 4, checkIn: null, checkOut: null },
      {
        employee_id: userIds[3],
        daysAgo: 3,
        checkIn: "09:00:00",
        checkOut: "16:30:00",
      },

      // Bob Johnson
      {
        employee_id: userIds[4],
        daysAgo: 7,
        checkIn: "09:00:00",
        checkOut: "15:00:00",
      },
      {
        employee_id: userIds[4],
        daysAgo: 6,
        checkIn: "08:50:00",
        checkOut: "16:00:00",
      },
      {
        employee_id: userIds[4],
        daysAgo: 5,
        checkIn: "09:05:00",
        checkOut: "14:30:00",
      },
      {
        employee_id: userIds[4],
        daysAgo: 4,
        checkIn: "09:00:00",
        checkOut: "17:30:00",
      },

      // Alice Williams
      {
        employee_id: userIds[5],
        daysAgo: 7,
        checkIn: "09:00:00",
        checkOut: "18:00:00",
      },
      { employee_id: userIds[5], daysAgo: 6, checkIn: null, checkOut: null },
      {
        employee_id: userIds[5],
        daysAgo: 5,
        checkIn: "10:30:00",
        checkOut: "19:00:00",
      },
      {
        employee_id: userIds[5],
        daysAgo: 4,
        checkIn: "09:00:00",
        checkOut: "17:00:00",
      },
    ];

    for (const summary of summaries) {
      const date = new Date();
      date.setDate(date.getDate() - summary.daysAgo);
      const dateStr = date.toISOString().split("T")[0];

      const workHours = calculateWorkHours(summary.checkIn, summary.checkOut);
      const status = determineStatus(summary.checkIn, summary.checkOut);

      await connection.execute(
        "INSERT INTO attendance_summaries (employee_id, date, check_in_time, check_out_time, status, work_hours) VALUES (?, ?, ?, ?, ?, ?)",
        [
          summary.employee_id,
          dateStr,
          summary.checkIn,
          summary.checkOut,
          status,
          workHours,
        ]
      );
    }
    console.log(`✅ Created ${summaries.length} attendance summaries\n`);

    // Display summary
    console.log("📈 Seed Summary:");
    const [userCount] = await connection.execute(
      "SELECT COUNT(*) as count FROM users"
    );
    const [recordCount] = await connection.execute(
      "SELECT COUNT(*) as count FROM attendance_records"
    );
    const [summaryCount] = await connection.execute(
      "SELECT COUNT(*) as count FROM attendance_summaries"
    );

    console.log(`  • Users: ${userCount[0].count}`);
    console.log(`  • Attendance Records: ${recordCount[0].count}`);
    console.log(`  • Attendance Summaries: ${summaryCount[0].count}`);

    console.log("\n📋 Test User Credentials:");
    console.log("  Email: admin@attendance.com");
    console.log("  Email: manager@attendance.com");
    console.log("  Email: john.doe@attendance.com");
    console.log("  Email: jane.smith@attendance.com");
    console.log("  Email: bob.johnson@attendance.com");
    console.log("  Email: alice.williams@attendance.com");
    console.log(`  Password (all users): ${DEFAULT_PASSWORD}`);

    console.log("\n✅ Database seeding completed successfully!");
  } catch (error) {
    console.error("\n❌ Error seeding database:", error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run seed
seed();
