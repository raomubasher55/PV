import { Request, Response, NextFunction } from 'express';
import { AuthError } from '../errors/auth-error.js';
import { config } from '../config/env.config.js';
import { HmiService } from '../services/hmi.service.js';

export class AuthHmiMiddleware {
  constructor(private hmiService: HmiService) {}

  handle = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const apiKey = req.headers[config.hmiApiKeyHeader.toLowerCase()] as string | undefined;
    if (!apiKey) {
      throw new AuthError('Missing HMI API key');
    }

    const hmi = await this.hmiService.validateApiKey(apiKey);
    if (!hmi) {
      throw new AuthError('Invalid HMI API key');
    }

    req.tenantId = hmi.tenantId.toString();
    req.hmiId = hmi._id.toString();
    req.apiKeyId = apiKey;
    next();
  };
}
