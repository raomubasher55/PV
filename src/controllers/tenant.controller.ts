import { Request, Response } from 'express';
import { TenantService } from '../services/tenant.service.js';
import { ApiResponseBuilder } from '../utils/api-response.js';
import { AsyncHandler } from '../utils/async-handler.js';
import { ValidationError } from '../errors/validation-error.js';
import { AuthError } from '../errors/auth-error.js';
import { AuthUserMiddleware } from '../middlewares/auth-user.middleware.js';

export class TenantController {
  constructor(private tenantService: TenantService) {}

  list = AsyncHandler.wrap(async (req: Request, res: Response) => {
    if (!req.userId) {
      throw new AuthError('Missing user context');
    }
    const tenants = await this.tenantService.listTenantsForUser(req.userId);
    res.json(ApiResponseBuilder.ok(tenants));
  });

  create = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const { name, code } = req.body;
    const tenant = await this.tenantService.createTenant(name, code, req.userId);
    res.status(201).json(ApiResponseBuilder.ok(tenant));
  });

  getById = AsyncHandler.wrap(async (req: Request, res: Response) => {
    if (!req.userId) {
      throw new AuthError('Missing user context');
    }
    const userTenants = await this.tenantService.listTenantsForUser(req.userId);
    if (userTenants.length && !userTenants.some((t) => t.id === req.params.id)) {
      throw new ValidationError('Tenant not accessible for this user');
    }
    const tenant = await this.tenantService.getTenantById(req.params.id);
    res.json(ApiResponseBuilder.ok(tenant));
  });

  assignUser = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const { userId } = req.body;
    if (!userId) {
      throw new ValidationError('userId is required');
    }
    await this.tenantService.assignUserToTenant(req.params.id, userId);
    res.json(ApiResponseBuilder.ok(true, 'User assigned to tenant'));
  });
}
