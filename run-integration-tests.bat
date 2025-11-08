@echo off
REM Integration Test Runner for Windows
REM This script starts services, runs tests, and cleans up

echo ========================================
echo Attendance System Integration Tests
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not running. Please start Docker Desktop.
    exit /b 1
)

echo [1/6] Stopping existing services...
docker compose down -v >nul 2>&1

echo [2/6] Starting services...
docker compose up -d
if errorlevel 1 (
    echo ERROR: Failed to start services
    exit /b 1
)

echo [3/6] Waiting for services to be ready (60 seconds)...
timeout /t 60 /nobreak >nul

echo [4/6] Seeding test data...
cd docker
call npm install >nul 2>&1
node seed.js
if errorlevel 1 (
    echo WARNING: Failed to seed data, continuing anyway...
)
cd ..

echo [5/6] Running integration tests...
echo.
node integration-test.js
set TEST_EXIT_CODE=%errorlevel%

echo.
echo [6/6] Cleaning up...
docker compose down >nul 2>&1

echo.
echo ========================================
if %TEST_EXIT_CODE% equ 0 (
    echo Tests PASSED
) else (
    echo Tests FAILED
)
echo ========================================

exit /b %TEST_EXIT_CODE%
