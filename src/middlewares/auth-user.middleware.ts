import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.config.js';
import { AuthError } from '../errors/auth-error.js';

interface UserTokenPayload {
  userId: string;
  tenantId?: string | null;
  tenantIds?: string[];
  role: string;
  iat?: number;
  exp?: number;
}

export class AuthUserMiddleware {
  static handle(req: Request, _res: Response, next: NextFunction): void {
    AuthUserMiddleware.verifyAndAttach(req);
    next();
  }

  static requireRoles(roles: string[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
      AuthUserMiddleware.verifyAndAttach(req);
      if (!req.userRole) {
        throw new AuthError('Missing role');
      }
      if (!roles.includes(req.userRole)) {
        throw new AuthError('Forbidden');
      }
      next();
    };
  }

  private static verifyAndAttach(req: Request): void {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthError('Missing Authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const payload = jwt.verify(token, config.jwtSecret) as UserTokenPayload;
    req.userId = payload.userId;
    req.tenantIds = payload.tenantIds;
    req.tenantId =
      payload.tenantId ??
      payload.tenantIds?.[0] ??
      (typeof req.body?.tenantId === 'string' ? req.body.tenantId : undefined) ??
      (typeof req.query?.tenantId === 'string' ? (req.query.tenantId as string) : undefined);
    req.userRole = payload.role;
  }
}
