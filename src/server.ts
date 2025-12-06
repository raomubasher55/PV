import { app } from './app.js';
import { Database } from './config/db.config.js';
import { config } from './config/env.config.js';
import { logger } from './logger/logger.js';

const startServer = async (): Promise<void> => {
  await Database.connect();
  app.listen(config.port, () => {
    logger.info(`Server listening on port ${config.port}`);
  });
};

startServer().catch((error) => {
  logger.error('Server failed to start', error);
  process.exit(1);
});
