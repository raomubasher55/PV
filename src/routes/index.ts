import { Router } from 'express';
import { TenantService } from '../services/tenant.service.js';
import { UserService } from '../services/user.service.js';
import { HmiService } from '../services/hmi.service.js';
import { MeasurementsIngestionService } from '../services/measurements-ingestion.service.js';
import { MeasurementsQueryService } from '../services/measurements-query.service.js';
import { TenantRoutes } from './tenant.routes.js';
import { UserRoutes } from './user.routes.js';
import { HmiRoutes } from './hmi.routes.js';
import { MeasurementRoutes } from './measurement.routes.js';
import { AuthRoutes } from './auth.routes.js';

export interface RouteDependencies {
  tenantService: TenantService;
  userService: UserService;
  hmiService: HmiService;
  ingestionService: MeasurementsIngestionService;
  queryService: MeasurementsQueryService;
}

export class ApiRoutes {
  constructor(private deps: RouteDependencies) {}

  getRouter(): Router {
    const router = Router();

    router.get('/health', (_req, res) => res.json({ status: 'ok' }));

    router.use(new TenantRoutes(this.deps.tenantService).getRouter());
    router.use(new AuthRoutes(this.deps.userService).getRouter());
    router.use(new UserRoutes(this.deps.userService).getRouter());
    router.use(new HmiRoutes(this.deps.hmiService).getRouter());
    router.use(
      new MeasurementRoutes(this.deps.ingestionService, this.deps.hmiService, this.deps.queryService).getRouter()
    );

    return router;
  }
}
