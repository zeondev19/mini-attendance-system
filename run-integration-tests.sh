#!/bin/bash
# Integration Test Runner for Linux/Mac
# This script starts services, runs tests, and cleans up

set -e

echo "========================================"
echo "Attendance System Integration Tests"
echo "========================================"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "ERROR: Docker is not running. Please start Docker."
    exit 1
fi

echo "[1/6] Stopping existing services..."
docker compose down -v > /dev/null 2>&1 || true

echo "[2/6] Starting services..."
docker compose up -d

echo "[3/6] Waiting for services to be ready (60 seconds)..."
sleep 60

echo "[4/6] Seeding test data..."
cd docker
npm install > /dev/null 2>&1 || true
node seed.js || echo "WARNING: Failed to seed data, continuing anyway..."
cd ..

echo "[5/6] Running integration tests..."
echo ""
node integration-test.js
TEST_EXIT_CODE=$?

echo ""
echo "[6/6] Cleaning up..."
docker compose down > /dev/null 2>&1 || true

echo ""
echo "========================================"
if [ $TEST_EXIT_CODE -eq 0 ]; then
    echo "Tests PASSED"
else
    echo "Tests FAILED"
fi
echo "========================================"

exit $TEST_EXIT_CODE
