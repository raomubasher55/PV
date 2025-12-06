import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/app-error.js';

export class NotFoundMiddleware {
  static handle(req: Request, _res: Response, next: NextFunction): void {
    next(new AppError(`Not Found: ${req.method} ${req.originalUrl}`, 404));
  }
}
