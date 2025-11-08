import dotenv from 'dotenv';
import app from './app';
import { logger } from './utils/logger';
import './config/database'; // Initialize database connection
import './config/redis'; // Initialize Redis connection
import { startWorker } from './workers/eventConsumer';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3003;

app.listen(PORT, () => {
  logger.info(`Report service started successfully`, {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
  });
  
  // Start the event consumer worker
  startWorker().catch((error) => {
    logger.error('Event consumer worker failed to start', {
      error: error.message,
      stack: error.stack,
    });
    process.exit(1);
  });
});
