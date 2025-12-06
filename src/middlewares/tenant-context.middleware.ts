import { Request, Response, NextFunction } from 'express';
import { AuthError } from '../errors/auth-error.js';

export class TenantContextMiddleware {
  static ensureTenant(req: Request, _res: Response, next: NextFunction): void {
    const bodyTenant = typeof req.body?.tenantId === 'string' ? req.body.tenantId : undefined;
    const queryTenant = typeof req.query?.tenantId === 'string' ? (req.query.tenantId as string) : undefined;

    if (!req.tenantId && (bodyTenant || queryTenant)) {
      req.tenantId = bodyTenant ?? queryTenant;
    }

    if (!req.tenantId) {
      throw new AuthError('Tenant context missing');
    }
    next();
  }
}
