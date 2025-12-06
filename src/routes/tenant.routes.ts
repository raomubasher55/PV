import { Router } from 'express';
import { TenantService } from '../services/tenant.service.js';
import { TenantController } from '../controllers/tenant.controller.js';
import { ValidationMiddleware } from '../middlewares/validation.middleware.js';
import { tenantSchemas } from '../validation/schemas.js';
import { AuthUserMiddleware } from '../middlewares/auth-user.middleware.js';

export class TenantRoutes {
  private readonly controller: TenantController;

  constructor(private tenantService: TenantService) {
    this.controller = new TenantController(tenantService);
  }

  getRouter(): Router {
    
    const router = Router();
    router.get('/tenants', AuthUserMiddleware.handle, this.controller.list);
    router.post(
      '/tenants',
      AuthUserMiddleware.handle,
      AuthUserMiddleware.requireRoles(['admin']),
      ValidationMiddleware.body(tenantSchemas.create),
      this.controller.create
    );
    router.get('/tenants/:id', AuthUserMiddleware.handle, this.controller.getById);
    router.put(
      '/tenants/:id/users',
      AuthUserMiddleware.handle,
      AuthUserMiddleware.requireRoles(['admin']),
      ValidationMiddleware.body(tenantSchemas.assignUser),
      this.controller.assignUser
    );
    return router;
  }
}
