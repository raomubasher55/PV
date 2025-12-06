import { Request, Response, NextFunction } from 'express';
import { AuthError } from '../errors/auth-error.js';
import { ForbiddenError } from '../errors/forbidden-error.js';

export class RoleMiddleware {
  static allow(roles: string[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
      if (!req.userRole) {
        throw new AuthError('Missing role');
      }
      if (!roles.includes(req.userRole)) {
        throw new ForbiddenError(`Required role: ${roles.join(', ')}`);
      }
      next();
    };
  }
}
