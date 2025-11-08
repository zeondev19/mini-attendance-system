@echo off
REM Integration Test Runner for Windows
REM This script runs comprehensive integration tests

setlocal enabledelayedexpansion

echo.
echo ========================================
echo  Mini Attendance System - Test Runner
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker is not running!
    echo Please start Docker Desktop and try again.
    exit /b 1
)

echo [OK] Docker is running
echo.

REM Check if services are running
echo Checking if services are running...
docker compose ps | findstr "attendance-mysql" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARN] Services are not running. Starting services...
    echo.
    docker compose up -d
    echo.
    echo Waiting for services to be healthy (60 seconds)...
    timeout /t 60 /nobreak >nul
) else (
    echo [OK] Services are already running
)

echo.
echo Checking service health...
echo.

REM Wait for services to be healthy
set MAX_RETRIES=30
set RETRY_COUNT=0

:check_health
set /a RETRY_COUNT+=1
if %RETRY_COUNT% GTR %MAX_RETRIES% (
    echo [ERROR] Services did not become healthy in time
    echo.
    echo Showing service logs:
    docker compose logs --tail=50
    exit /b 1
)

REM Check Auth Service
curl -s http://localhost:3001/api/auth/health >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WAIT] Auth service not ready yet... (attempt %RETRY_COUNT%/%MAX_RETRIES%)
    timeout /t 2 /nobreak >nul
    goto check_health
)

REM Check Attendance Service
curl -s http://localhost:3002/api/attendance/health >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WAIT] Attendance service not ready yet... (attempt %RETRY_COUNT%/%MAX_RETRIES%)
    timeout /t 2 /nobreak >nul
    goto check_health
)

REM Check Report Service
curl -s http://localhost:3003/api/reports/health >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WAIT] Report service not ready yet... (attempt %RETRY_COUNT%/%MAX_RETRIES%)
    timeout /t 2 /nobreak >nul
    goto check_health
)

echo [OK] All services are healthy!
echo.

REM Check if database is seeded
echo Checking if database is seeded...
docker compose exec -T mysql mysql -uattendance_user -psecurepassword123 attendance_db -e "SELECT COUNT(*) FROM users;" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARN] Database might not be seeded. Running seed script...
    cd docker
    call seed.bat docker
    cd ..
    echo.
)

echo.
echo ========================================
echo  Running Integration Tests
echo ========================================
echo.

REM Run the integration tests
node test-integration.js

set TEST_EXIT_CODE=%ERRORLEVEL%

echo.
echo ========================================
echo  Test Run Complete
echo ========================================
echo.

if %TEST_EXIT_CODE% EQU 0 (
    echo [SUCCESS] All tests passed!
) else (
    echo [FAILED] Some tests failed. Check output above.
)

echo.
echo To view service logs:
echo   docker compose logs
echo.
echo To view specific service logs:
echo   docker compose logs auth-service
echo   docker compose logs attendance-service
echo   docker compose logs report-service
echo.

exit /b %TEST_EXIT_CODE%
