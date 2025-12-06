import { Router } from 'express';
import { HmiService } from '../services/hmi.service.js';
import { HmiController } from '../controllers/hmi.controller.js';
import { AuthUserMiddleware } from '../middlewares/auth-user.middleware.js';
import { TenantContextMiddleware } from '../middlewares/tenant-context.middleware.js';
import { ValidationMiddleware } from '../middlewares/validation.middleware.js';
import { hmiSchemas } from '../validation/schemas.js';

export class HmiRoutes {
  private readonly controller: HmiController;

  constructor(private hmiService: HmiService) {
    this.controller = new HmiController(hmiService);
  }

  getRouter(): Router {
    const router = Router();
    router.get('/hmis', AuthUserMiddleware.handle, TenantContextMiddleware.ensureTenant, this.controller.list);
    router.post(
      '/hmis',
      AuthUserMiddleware.handle,
      TenantContextMiddleware.ensureTenant,
      ValidationMiddleware.body(hmiSchemas.create),
      this.controller.create
    );
    router.get('/hmis/:id', AuthUserMiddleware.handle, TenantContextMiddleware.ensureTenant, this.controller.getById);
    return router;
  }
}
