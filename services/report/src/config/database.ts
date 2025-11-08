import mysql from 'mysql2/promise';
import { logger } from '../utils/logger';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  database: process.env.DB_NAME || 'attendance_db',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test connection on startup
pool.getConnection()
  .then((connection) => {
    logger.info('Database connection established successfully');
    connection.release();
  })
  .catch((error) => {
    logger.error('Failed to connect to database', { error: error.message });
    process.exit(1);
  });

export { pool };
export default pool;
