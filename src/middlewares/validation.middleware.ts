import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { ValidationError } from '../errors/validation-error.js';

export class ValidationMiddleware {
  static body(schema: ZodSchema) {
    return (req: Request, _res: Response, next: NextFunction): void => {
      const result = schema.safeParse(req.body);
      if (!result.success) {
        next(new ValidationError('Invalid request body', result.error.flatten()));
        return;
      }
      req.body = result.data;
      next();
    };
  }

  static query(schema: ZodSchema) {
    return (req: Request, _res: Response, next: NextFunction): void => {
      const result = schema.safeParse(req.query);
      if (!result.success) {
        next(new ValidationError('Invalid query parameters', result.error.flatten()));
        return;
      }
      req.query = result.data as unknown as Request['query'];
      next();
    };
  }
}
