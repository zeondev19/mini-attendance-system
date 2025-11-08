@echo off
echo.
echo ========================================
echo  Checking Docker Services Status
echo ========================================
echo.

echo Checking if Docker is running...
docker info >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker is not running!
    exit /b 1
)
echo [OK] Docker is running
echo.

echo Checking services...
docker compose ps
echo.

echo Checking service health...
echo.

echo [1/3] Auth Service...
curl -s http://localhost:3001/api/auth/health >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Auth Service is healthy
) else (
    echo [WAIT] Auth Service not ready yet
)

echo [2/3] Attendance Service...
curl -s http://localhost:3002/api/attendance/health >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Attendance Service is healthy
) else (
    echo [WAIT] Attendance Service not ready yet
)

echo [3/3] Report Service...
curl -s http://localhost:3003/api/reports/health >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Report Service is healthy
) else (
    echo [WAIT] Report Service not ready yet
)

echo.
echo ========================================
echo  To view logs: docker compose logs -f
echo  To stop: docker compose down
echo ========================================
echo.
