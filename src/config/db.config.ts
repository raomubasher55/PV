import mongoose from 'mongoose';
import { config } from './env.config.js';
import { logger } from '../logger/logger.js';

export class Database {
  static async connect(): Promise<void> {
    try {
      await mongoose.connect(config.mongoUri);
      logger.info(`Connected to MongoDB at ${config.mongoUri}`);
    } catch (error) {
      logger.error('MongoDB connection failed', error);
      process.exit(1);
    }
  }
}

export const connectToDatabase = Database.connect;
