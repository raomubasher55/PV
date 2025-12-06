import dotenv from 'dotenv';

dotenv.config();

export interface EnvConfig {
  port: number;
  mongoUri: string;
  jwtSecret: string;
  hmiApiKeyHeader: string;
  logLevel: 'debug' | 'info' | 'error';
}

const env = process.env;

class ConfigService {
  private static readonly instance: EnvConfig = {
    port: Number(env.PORT) || 3001,
    mongoUri: env.MONGO_URI || 'mongodb://localhost:27017/hmi_monitoring',
    jwtSecret: env.JWT_SECRET || 'change-me',
    hmiApiKeyHeader: env.HMI_API_KEY_HEADER || 'x-hmi-api-key',
    logLevel: (env.LOG_LEVEL as EnvConfig['logLevel']) || 'info',
  };

  static get values(): EnvConfig {
    return this.instance;
  }
}

export const config: EnvConfig = ConfigService.values;
export { ConfigService };
