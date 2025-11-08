@echo off
REM Database Seed Script Wrapper for Windows
REM This script provides an easy way to seed the database with test data

setlocal enabledelayedexpansion

REM Default configuration
if "%DB_HOST%"=="" set DB_HOST=localhost
if "%DB_PORT%"=="" set DB_PORT=3306
if "%DB_USER%"=="" set DB_USER=root
if "%DB_PASSWORD%"=="" set DB_PASSWORD=rootpassword
if "%DB_NAME%"=="" set DB_NAME=attendance_db

echo.
echo Mini Attendance System - Database Seed
echo ======================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Node.js found
    set USE_NODE=true
) else (
    echo [WARN] Node.js not found, will use SQL seed script
    set USE_NODE=false
)

REM Check if MySQL client is installed
where mysql >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] MySQL client found
    set HAS_MYSQL_CLIENT=true
) else (
    echo [WARN] MySQL client not found
    set HAS_MYSQL_CLIENT=false
)

echo.

REM Parse command line arguments
set MODE=%1
if "%MODE%"=="" set MODE=auto

if "%MODE%"=="node" goto seed_node
if "%MODE%"=="sql" goto seed_sql
if "%MODE%"=="docker" goto seed_docker
if "%MODE%"=="auto" goto seed_auto
if "%MODE%"=="help" goto show_help
if "%MODE%"=="-h" goto show_help
if "%MODE%"=="--help" goto show_help

echo [ERROR] Unknown mode '%MODE%'
echo Run '%~nx0 help' for usage information
exit /b 1

:seed_node
if "%USE_NODE%"=="false" (
    echo [ERROR] Node.js is not installed
    exit /b 1
)

echo Using Node.js seed script...
echo.

cd /d "%~dp0"

REM Install dependencies if needed
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

REM Run seed script
node seed.js
goto end

:seed_sql
if "%HAS_MYSQL_CLIENT%"=="false" (
    echo [ERROR] MySQL client is required for SQL seeding
    echo Please install MySQL client or Node.js to run the seed script
    exit /b 1
)

echo Using SQL seed script...
echo.
echo Connecting to database: %DB_HOST%:%DB_PORT%/%DB_NAME%

mysql -h %DB_HOST% -P %DB_PORT% -u %DB_USER% -p%DB_PASSWORD% %DB_NAME% < "%~dp0seed.sql"
goto end

:seed_docker
echo Using Docker to seed database...
echo.

REM Check if docker-compose is available
where docker-compose >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    set DOCKER_COMPOSE=docker-compose
) else (
    docker compose version >nul 2>nul
    if %ERRORLEVEL% EQU 0 (
        set DOCKER_COMPOSE=docker compose
    ) else (
        echo [ERROR] Docker Compose not found
        exit /b 1
    )
)

REM Get MySQL container ID
for /f "tokens=*" %%i in ('%DOCKER_COMPOSE% ps -q mysql') do set MYSQL_CONTAINER=%%i

if "%MYSQL_CONTAINER%"=="" (
    echo [ERROR] MySQL container not running
    echo Please start the services with: docker-compose up -d
    exit /b 1
)

echo Copying seed script to container...
docker cp "%~dp0seed.sql" %MYSQL_CONTAINER%:/tmp/seed.sql

echo Executing seed script...
%DOCKER_COMPOSE% exec -T mysql mysql -u %DB_USER% -p%DB_PASSWORD% %DB_NAME% < "%~dp0seed.sql"

echo.
echo [OK] Database seeded successfully!
goto end

:seed_auto
if "%USE_NODE%"=="true" (
    goto seed_node
) else if "%HAS_MYSQL_CLIENT%"=="true" (
    goto seed_sql
) else (
    echo [ERROR] Neither Node.js nor MySQL client found
    echo Please install one of the following:
    echo   - Node.js (recommended): https://nodejs.org/
    echo   - MySQL Client
    echo.
    echo Or use Docker: %~nx0 docker
    exit /b 1
)

:show_help
echo Usage: %~nx0 [mode]
echo.
echo Modes:
echo   auto     - Automatically choose best method (default)
echo   node     - Use Node.js seed script (generates real bcrypt hashes)
echo   sql      - Use SQL seed script (faster, placeholder hashes)
echo   docker   - Seed via Docker Compose
echo   help     - Show this help message
echo.
echo Environment Variables:
echo   DB_HOST      - Database host (default: localhost)
echo   DB_PORT      - Database port (default: 3306)
echo   DB_USER      - Database user (default: root)
echo   DB_PASSWORD  - Database password (default: rootpassword)
echo   DB_NAME      - Database name (default: attendance_db)
echo.
echo Examples:
echo   %~nx0                    # Auto-detect and seed
echo   %~nx0 node               # Use Node.js script
echo   %~nx0 docker             # Use Docker Compose
echo   set DB_HOST=db ^& %~nx0 node    # Custom host
goto end

:end
endlocal
