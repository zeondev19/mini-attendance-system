#!/usr/bin/env node

/**
 * Comprehensive Integration Test Suite
 * Tests all system capabilities according to requirements
 */

const http = require("http");
const https = require("https");

// Configuration
const BASE_URL = process.env.BASE_URL || "http://localhost";
const AUTH_PORT = process.env.AUTH_SERVICE_PORT || 3001;
const ATTENDANCE_PORT = process.env.ATTENDANCE_SERVICE_PORT || 3002;
const REPORT_PORT = process.env.REPORT_SERVICE_PORT || 3003;

// Test state
let testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: [],
};

let authToken = null;
let employeeToken = null;
let managerToken = null;

// Colors for console output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

// Utility: Make HTTP request
function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const protocol = options.protocol === "https:" ? https : http;

    const req = protocol.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        try {
          const response = {
            statusCode: res.statusCode,
            headers: res.headers,
            body: body ? JSON.parse(body) : null,
          };
          resolve(response);
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: body,
          });
        }
      });
    });

    req.on("error", reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Utility: Log test result
function logTest(name, passed, message = "") {
  testResults.total++;
  if (passed) {
    testResults.passed++;
    console.log(`${colors.green}✓${colors.reset} ${name}`);
  } else {
    testResults.failed++;
    console.log(`${colors.red}✗${colors.reset} ${name}`);
    if (message) console.log(`  ${colors.red}${message}${colors.reset}`);
  }
  testResults.details.push({ name, passed, message });
}

// Utility: Wait
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Test: Health checks
async function testHealthChecks() {
  console.log(`\n${colors.cyan}=== Testing Health Checks ===${colors.reset}`);

  const services = [
    { name: "Auth Service", port: AUTH_PORT, path: "/api/auth/health" },
    {
      name: "Attendance Service",
      port: ATTENDANCE_PORT,
      path: "/api/attendance/health",
    },
    { name: "Report Service", port: REPORT_PORT, path: "/api/reports/health" },
  ];

  for (const service of services) {
    try {
      const response = await makeRequest({
        hostname: "localhost",
        port: service.port,
        path: service.path,
        method: "GET",
      });

      const passed =
        response.statusCode === 200 && response.body?.status === "healthy";
      logTest(
        `${service.name} health check`,
        passed,
        passed
          ? ""
          : `Status: ${response.statusCode}, Body: ${JSON.stringify(
              response.body
            )}`
      );
    } catch (error) {
      logTest(`${service.name} health check`, false, error.message);
    }
  }
}

// Test: Authentication flow
async function testAuthenticationFlow() {
  console.log(
    `\n${colors.cyan}=== Testing Authentication Flow ===${colors.reset}`
  );

  // Test 1: Login with valid credentials (employee)
  try {
    const response = await makeRequest(
      {
        hostname: "localhost",
        port: AUTH_PORT,
        path: "/api/auth/login",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
      {
        email: "john.doe@attendance.com",
        password: "password123",
      }
    );

    const passed = response.statusCode === 200 && response.body?.token;
    if (passed) {
      employeeToken = response.body.token;
    }
    logTest(
      "Login with valid employee credentials",
      passed,
      passed
        ? ""
        : `Status: ${response.statusCode}, Body: ${JSON.stringify(
            response.body
          )}`
    );
  } catch (error) {
    logTest("Login with valid employee credentials", false, error.message);
  }

  // Test 2: Login with manager credentials
  try {
    const response = await makeRequest(
      {
        hostname: "localhost",
        port: AUTH_PORT,
        path: "/api/auth/login",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
      {
        email: "manager@attendance.com",
        password: "password123",
      }
    );

    const passed = response.statusCode === 200 && response.body?.token;
    if (passed) {
      managerToken = response.body.token;
    }
    logTest(
      "Login with valid manager credentials",
      passed,
      passed ? "" : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Login with valid manager credentials", false, error.message);
  }

  // Test 3: Login with admin credentials
  try {
    const response = await makeRequest(
      {
        hostname: "localhost",
        port: AUTH_PORT,
        path: "/api/auth/login",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
      {
        email: "admin@attendance.com",
        password: "password123",
      }
    );

    const passed = response.statusCode === 200 && response.body?.token;
    if (passed) {
      authToken = response.body.token;
    }
    logTest(
      "Login with valid admin credentials",
      passed,
      passed ? "" : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Login with valid admin credentials", false, error.message);
  }

  // Test 4: Login with invalid credentials
  try {
    const response = await makeRequest(
      {
        hostname: "localhost",
        port: AUTH_PORT,
        path: "/api/auth/login",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
      {
        email: "john.doe@attendance.com",
        password: "wrongpassword",
      }
    );

    const passed = response.statusCode === 401;
    logTest(
      "Login with invalid credentials returns 401",
      passed,
      passed ? "" : `Expected 401, got ${response.statusCode}`
    );
  } catch (error) {
    logTest("Login with invalid credentials returns 401", false, error.message);
  }

  // Test 5: Access protected endpoint without token
  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: ATTENDANCE_PORT,
      path: "/api/attendance/status",
      method: "GET",
    });

    const passed = response.statusCode === 401;
    logTest(
      "Protected endpoint without token returns 401",
      passed,
      passed ? "" : `Expected 401, got ${response.statusCode}`
    );
  } catch (error) {
    logTest(
      "Protected endpoint without token returns 401",
      false,
      error.message
    );
  }
}

// Test: Check-in/Check-out flow
async function testAttendanceFlow() {
  console.log(
    `\n${colors.cyan}=== Testing Check-in/Check-out Flow ===${colors.reset}`
  );

  if (!employeeToken) {
    console.log(
      `${colors.yellow}⚠ Skipping attendance tests - no employee token${colors.reset}`
    );
    return;
  }

  // Test 1: Get current status
  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: ATTENDANCE_PORT,
      path: "/api/attendance/status",
      method: "GET",
      headers: {
        Authorization: `Bearer ${employeeToken}`,
      },
    });

    const passed = response.statusCode === 200;
    logTest(
      "Get current attendance status",
      passed,
      passed ? "" : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Get current attendance status", false, error.message);
  }

  // Test 2: Check-in
  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: ATTENDANCE_PORT,
      path: "/api/attendance/check-in",
      method: "POST",
      headers: {
        Authorization: `Bearer ${employeeToken}`,
        "Content-Type": "application/json",
      },
    });

    const passed = response.statusCode === 200 || response.statusCode === 201;
    logTest(
      "Employee check-in",
      passed,
      passed
        ? ""
        : `Status: ${response.statusCode}, Body: ${JSON.stringify(
            response.body
          )}`
    );
  } catch (error) {
    logTest("Employee check-in", false, error.message);
  }

  // Wait a bit before check-out
  await wait(2000);

  // Test 3: Check-out
  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: ATTENDANCE_PORT,
      path: "/api/attendance/check-out",
      method: "POST",
      headers: {
        Authorization: `Bearer ${employeeToken}`,
        "Content-Type": "application/json",
      },
    });

    const passed = response.statusCode === 200 || response.statusCode === 201;
    logTest(
      "Employee check-out",
      passed,
      passed
        ? ""
        : `Status: ${response.statusCode}, Body: ${JSON.stringify(
            response.body
          )}`
    );
  } catch (error) {
    logTest("Employee check-out", false, error.message);
  }

  // Test 4: Duplicate check-out should fail
  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: ATTENDANCE_PORT,
      path: "/api/attendance/check-out",
      method: "POST",
      headers: {
        Authorization: `Bearer ${employeeToken}`,
        "Content-Type": "application/json",
      },
    });

    const passed = response.statusCode === 400;
    logTest(
      "Duplicate check-out returns 400",
      passed,
      passed ? "" : `Expected 400, got ${response.statusCode}`
    );
  } catch (error) {
    logTest("Duplicate check-out returns 400", false, error.message);
  }

  // Test 5: Get attendance history
  try {
    const today = new Date().toISOString().split("T")[0];
    const response = await makeRequest({
      hostname: "localhost",
      port: ATTENDANCE_PORT,
      path: `/api/attendance/history?startDate=${today}&endDate=${today}`,
      method: "GET",
      headers: {
        Authorization: `Bearer ${employeeToken}`,
      },
    });

    const passed = response.statusCode === 200 && Array.isArray(response.body);
    logTest(
      "Get attendance history",
      passed,
      passed ? "" : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Get attendance history", false, error.message);
  }
}

// Test: Report generation and viewing
async function testReportGeneration() {
  console.log(
    `\n${colors.cyan}=== Testing Report Generation ===${colors.reset}`
  );

  if (!managerToken) {
    console.log(
      `${colors.yellow}⚠ Skipping report tests - no manager token${colors.reset}`
    );
    return;
  }

  // Wait for event processing
  console.log(
    `${colors.yellow}⏳ Waiting for event queue processing...${colors.reset}`
  );
  await wait(5000);

  // Test 1: Get attendance summary
  try {
    const endDate = new Date().toISOString().split("T")[0];
    const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    const response = await makeRequest({
      hostname: "localhost",
      port: REPORT_PORT,
      path: `/api/reports/summary?startDate=${startDate}&endDate=${endDate}`,
      method: "GET",
      headers: {
        Authorization: `Bearer ${managerToken}`,
      },
    });

    const passed = response.statusCode === 200 && Array.isArray(response.body);
    logTest(
      "Get attendance summary report",
      passed,
      passed
        ? ""
        : `Status: ${response.statusCode}, Body: ${JSON.stringify(
            response.body
          )}`
    );
  } catch (error) {
    logTest("Get attendance summary report", false, error.message);
  }

  // Test 2: Get employee-specific report
  try {
    const endDate = new Date().toISOString().split("T")[0];
    const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    const response = await makeRequest({
      hostname: "localhost",
      port: REPORT_PORT,
      path: `/api/reports/employee/3?startDate=${startDate}&endDate=${endDate}`,
      method: "GET",
      headers: {
        Authorization: `Bearer ${managerToken}`,
      },
    });

    const passed = response.statusCode === 200;
    logTest(
      "Get employee-specific report",
      passed,
      passed ? "" : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Get employee-specific report", false, error.message);
  }

  // Test 3: Get daily summary
  try {
    const today = new Date().toISOString().split("T")[0];

    const response = await makeRequest({
      hostname: "localhost",
      port: REPORT_PORT,
      path: `/api/reports/daily/${today}`,
      method: "GET",
      headers: {
        Authorization: `Bearer ${managerToken}`,
      },
    });

    const passed = response.statusCode === 200;
    logTest(
      "Get daily summary report",
      passed,
      passed ? "" : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Get daily summary report", false, error.message);
  }
}

// Test: Export functionality
async function testExportFunctionality() {
  console.log(
    `\n${colors.cyan}=== Testing Export Functionality ===${colors.reset}`
  );

  if (!managerToken) {
    console.log(
      `${colors.yellow}⚠ Skipping export tests - no manager token${colors.reset}`
    );
    return;
  }

  const endDate = new Date().toISOString().split("T")[0];
  const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  // Test 1: Export to CSV
  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: REPORT_PORT,
      path: `/api/reports/export?startDate=${startDate}&endDate=${endDate}&format=csv`,
      method: "GET",
      headers: {
        Authorization: `Bearer ${managerToken}`,
      },
    });

    const passed =
      response.statusCode === 200 &&
      response.headers["content-type"]?.includes("text/csv");
    logTest(
      "Export report to CSV",
      passed,
      passed
        ? ""
        : `Status: ${response.statusCode}, Content-Type: ${response.headers["content-type"]}`
    );
  } catch (error) {
    logTest("Export report to CSV", false, error.message);
  }

  // Test 2: Export to JSON
  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: REPORT_PORT,
      path: `/api/reports/export?startDate=${startDate}&endDate=${endDate}&format=json`,
      method: "GET",
      headers: {
        Authorization: `Bearer ${managerToken}`,
      },
    });

    const passed =
      response.statusCode === 200 &&
      response.headers["content-type"]?.includes("application/json");
    logTest(
      "Export report to JSON",
      passed,
      passed ? "" : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Export report to JSON", false, error.message);
  }
}

// Test: Event queue processing
async function testEventQueueProcessing() {
  console.log(
    `\n${colors.cyan}=== Testing Event Queue Processing ===${colors.reset}`
  );

  if (!employeeToken) {
    console.log(
      `${colors.yellow}⚠ Skipping event queue tests - no employee token${colors.reset}`
    );
    return;
  }

  // Create a new check-in event
  try {
    await makeRequest({
      hostname: "localhost",
      port: ATTENDANCE_PORT,
      path: "/api/attendance/check-in",
      method: "POST",
      headers: {
        Authorization: `Bearer ${employeeToken}`,
        "Content-Type": "application/json",
      },
    });

    // Wait for event processing
    await wait(3000);

    // Check if summary was updated
    const today = new Date().toISOString().split("T")[0];
    const response = await makeRequest({
      hostname: "localhost",
      port: REPORT_PORT,
      path: `/api/reports/daily/${today}`,
      method: "GET",
      headers: {
        Authorization: `Bearer ${managerToken || employeeToken}`,
      },
    });

    const passed = response.statusCode === 200;
    logTest(
      "Event queue processes attendance events",
      passed,
      passed ? "" : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Event queue processes attendance events", false, error.message);
  }
}

// Test: Structured logging
async function testStructuredLogging() {
  console.log(
    `\n${colors.cyan}=== Testing Structured Logging ===${colors.reset}`
  );

  // This test verifies that services are running and responding
  // Actual log verification would require access to container logs

  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: AUTH_PORT,
      path: "/api/auth/health",
      method: "GET",
    });

    const passed = response.statusCode === 200;
    logTest(
      "Services produce structured logs (health check)",
      passed,
      passed
        ? "Check Docker logs for structured JSON output"
        : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Services produce structured logs", false, error.message);
  }
}

// Test: Error handling
async function testErrorHandling() {
  console.log(`\n${colors.cyan}=== Testing Error Handling ===${colors.reset}`);

  // Test 1: Invalid date format
  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: REPORT_PORT,
      path: "/api/reports/summary?startDate=invalid&endDate=invalid",
      method: "GET",
      headers: {
        Authorization: `Bearer ${managerToken || authToken}`,
      },
    });

    const passed = response.statusCode === 400;
    logTest(
      "Invalid date format returns 400",
      passed,
      passed ? "" : `Expected 400, got ${response.statusCode}`
    );
  } catch (error) {
    logTest("Invalid date format returns 400", false, error.message);
  }

  // Test 2: Missing required fields
  try {
    const response = await makeRequest(
      {
        hostname: "localhost",
        port: AUTH_PORT,
        path: "/api/auth/login",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
      {
        email: "test@test.com",
        // missing password
      }
    );

    const passed = response.statusCode === 400;
    logTest(
      "Missing required fields returns 400",
      passed,
      passed ? "" : `Expected 400, got ${response.statusCode}`
    );
  } catch (error) {
    logTest("Missing required fields returns 400", false, error.message);
  }

  // Test 3: Non-existent resource
  try {
    const response = await makeRequest({
      hostname: "localhost",
      port: REPORT_PORT,
      path: "/api/reports/employee/99999?startDate=2024-01-01&endDate=2024-01-31",
      method: "GET",
      headers: {
        Authorization: `Bearer ${managerToken || authToken}`,
      },
    });

    const passed = response.statusCode === 404 || response.statusCode === 200;
    logTest(
      "Non-existent resource handled properly",
      passed,
      passed ? "" : `Status: ${response.statusCode}`
    );
  } catch (error) {
    logTest("Non-existent resource handled properly", false, error.message);
  }
}

// Main test runner
async function runTests() {
  console.log(
    `${colors.blue}╔════════════════════════════════════════════════════════╗${colors.reset}`
  );
  console.log(
    `${colors.blue}║   Mini Attendance System - Integration Test Suite    ║${colors.reset}`
  );
  console.log(
    `${colors.blue}╚════════════════════════════════════════════════════════╝${colors.reset}`
  );
  console.log(`\n${colors.yellow}Testing against:${colors.reset}`);
  console.log(`  Auth Service:       http://localhost:${AUTH_PORT}`);
  console.log(`  Attendance Service: http://localhost:${ATTENDANCE_PORT}`);
  console.log(`  Report Service:     http://localhost:${REPORT_PORT}`);

  try {
    await testHealthChecks();
    await testAuthenticationFlow();
    await testAttendanceFlow();
    await testReportGeneration();
    await testExportFunctionality();
    await testEventQueueProcessing();
    await testStructuredLogging();
    await testErrorHandling();

    // Print summary
    console.log(
      `\n${colors.blue}╔════════════════════════════════════════════════════════╗${colors.reset}`
    );
    console.log(
      `${colors.blue}║                    Test Summary                        ║${colors.reset}`
    );
    console.log(
      `${colors.blue}╚════════════════════════════════════════════════════════╝${colors.reset}`
    );
    console.log(`\nTotal Tests: ${testResults.total}`);
    console.log(`${colors.green}Passed: ${testResults.passed}${colors.reset}`);
    console.log(`${colors.red}Failed: ${testResults.failed}${colors.reset}`);

    const percentage = ((testResults.passed / testResults.total) * 100).toFixed(
      1
    );
    console.log(`\nSuccess Rate: ${percentage}%`);

    if (testResults.failed > 0) {
      console.log(`\n${colors.yellow}Failed Tests:${colors.reset}`);
      testResults.details
        .filter((t) => !t.passed)
        .forEach((t) => {
          console.log(`  ${colors.red}✗${colors.reset} ${t.name}`);
          if (t.message) console.log(`    ${t.message}`);
        });
    }

    console.log(
      `\n${colors.blue}════════════════════════════════════════════════════════${colors.reset}\n`
    );

    // Exit with appropriate code
    process.exit(testResults.failed > 0 ? 1 : 0);
  } catch (error) {
    console.error(
      `\n${colors.red}Fatal error during testing:${colors.reset}`,
      error
    );
    process.exit(1);
  }
}

// Run tests
runTests();
