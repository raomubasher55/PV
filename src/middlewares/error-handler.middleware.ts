import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/app-error.js';
import { ApiResponseBuilder } from '../utils/api-response.js';
import { logger } from '../logger/logger.js';

// Central error handler to standardize API errors
export class ErrorHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static handle(err: Error, _req: Request, res: Response, _next: NextFunction): void {
    const appError = err instanceof AppError ? err : new AppError('Internal Server Error', 500, err.message);

    if (appError.statusCode >= 500) {
      logger.error(appError.message, appError.details);
    } else {
      logger.info(appError.message, appError.details);
    }

    res.status(appError.statusCode).json(ApiResponseBuilder.fail(appError.message, appError.details));
  }
}
