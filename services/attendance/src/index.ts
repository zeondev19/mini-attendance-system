import dotenv from 'dotenv';
import app from './app';
import { logger } from './utils/logger';
import './config/database'; // Initialize database connection
import './config/redis'; // Initialize Redis connection

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  logger.info(`Attendance service started successfully`, {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
  });
});
