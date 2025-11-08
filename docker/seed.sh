#!/bin/bash

# Database Seed Script Wrapper
# This script provides an easy way to seed the database with test data

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Default configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-3306}"
DB_USER="${DB_USER:-root}"
DB_PASSWORD="${DB_PASSWORD:-rootpassword}"
DB_NAME="${DB_NAME:-attendance_db}"

# Script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo -e "${GREEN}🌱 Mini Attendance System - Database Seed${NC}\n"

# Check if Node.js is installed
if command -v node &> /dev/null; then
    echo -e "${GREEN}✓${NC} Node.js found: $(node --version)"
    USE_NODE=true
else
    echo -e "${YELLOW}⚠${NC} Node.js not found, will use SQL seed script"
    USE_NODE=false
fi

# Check if MySQL client is installed
if command -v mysql &> /dev/null; then
    echo -e "${GREEN}✓${NC} MySQL client found"
    HAS_MYSQL_CLIENT=true
else
    echo -e "${YELLOW}⚠${NC} MySQL client not found"
    HAS_MYSQL_CLIENT=false
fi

echo ""

# Function to seed using Node.js
seed_with_node() {
    echo -e "${GREEN}Using Node.js seed script...${NC}\n"
    
    cd "$SCRIPT_DIR"
    
    # Install dependencies if needed
    if [ ! -d "node_modules" ]; then
        echo "Installing dependencies..."
        npm install
        echo ""
    fi
    
    # Run seed script
    DB_HOST="$DB_HOST" \
    DB_PORT="$DB_PORT" \
    DB_USER="$DB_USER" \
    DB_PASSWORD="$DB_PASSWORD" \
    DB_NAME="$DB_NAME" \
    node seed.js
}

# Function to seed using SQL
seed_with_sql() {
    echo -e "${GREEN}Using SQL seed script...${NC}\n"
    
    if [ "$HAS_MYSQL_CLIENT" = false ]; then
        echo -e "${RED}❌ Error: MySQL client is required for SQL seeding${NC}"
        echo "Please install MySQL client or Node.js to run the seed script"
        exit 1
    fi
    
    echo "Connecting to database: $DB_HOST:$DB_PORT/$DB_NAME"
    mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < "$SCRIPT_DIR/seed.sql"
}

# Function to seed using Docker
seed_with_docker() {
    echo -e "${GREEN}Using Docker to seed database...${NC}\n"
    
    # Check if docker-compose is available
    if command -v docker-compose &> /dev/null; then
        DOCKER_COMPOSE="docker-compose"
    elif command -v docker &> /dev/null && docker compose version &> /dev/null; then
        DOCKER_COMPOSE="docker compose"
    else
        echo -e "${RED}❌ Error: Docker Compose not found${NC}"
        exit 1
    fi
    
    # Copy seed file to container
    MYSQL_CONTAINER=$($DOCKER_COMPOSE ps -q mysql)
    
    if [ -z "$MYSQL_CONTAINER" ]; then
        echo -e "${RED}❌ Error: MySQL container not running${NC}"
        echo "Please start the services with: docker-compose up -d"
        exit 1
    fi
    
    echo "Copying seed script to container..."
    docker cp "$SCRIPT_DIR/seed.sql" "$MYSQL_CONTAINER:/tmp/seed.sql"
    
    echo "Executing seed script..."
    $DOCKER_COMPOSE exec -T mysql mysql -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < "$SCRIPT_DIR/seed.sql"
    
    echo -e "\n${GREEN}✅ Database seeded successfully!${NC}"
}

# Parse command line arguments
case "${1:-auto}" in
    node)
        if [ "$USE_NODE" = false ]; then
            echo -e "${RED}❌ Error: Node.js is not installed${NC}"
            exit 1
        fi
        seed_with_node
        ;;
    sql)
        seed_with_sql
        ;;
    docker)
        seed_with_docker
        ;;
    auto)
        if [ "$USE_NODE" = true ]; then
            seed_with_node
        elif [ "$HAS_MYSQL_CLIENT" = true ]; then
            seed_with_sql
        else
            echo -e "${RED}❌ Error: Neither Node.js nor MySQL client found${NC}"
            echo "Please install one of the following:"
            echo "  - Node.js (recommended): https://nodejs.org/"
            echo "  - MySQL Client: apt-get install mysql-client"
            echo ""
            echo "Or use Docker: $0 docker"
            exit 1
        fi
        ;;
    help|--help|-h)
        echo "Usage: $0 [mode]"
        echo ""
        echo "Modes:"
        echo "  auto     - Automatically choose best method (default)"
        echo "  node     - Use Node.js seed script (generates real bcrypt hashes)"
        echo "  sql      - Use SQL seed script (faster, placeholder hashes)"
        echo "  docker   - Seed via Docker Compose"
        echo "  help     - Show this help message"
        echo ""
        echo "Environment Variables:"
        echo "  DB_HOST      - Database host (default: localhost)"
        echo "  DB_PORT      - Database port (default: 3306)"
        echo "  DB_USER      - Database user (default: root)"
        echo "  DB_PASSWORD  - Database password (default: rootpassword)"
        echo "  DB_NAME      - Database name (default: attendance_db)"
        echo ""
        echo "Examples:"
        echo "  $0                    # Auto-detect and seed"
        echo "  $0 node               # Use Node.js script"
        echo "  $0 docker             # Use Docker Compose"
        echo "  DB_HOST=db $0 node    # Custom host"
        exit 0
        ;;
    *)
        echo -e "${RED}❌ Error: Unknown mode '$1'${NC}"
        echo "Run '$0 help' for usage information"
        exit 1
        ;;
esac
