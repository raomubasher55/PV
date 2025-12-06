import { Router } from 'express';
import { MeasurementsIngestionService } from '../services/measurements-ingestion.service.js';
import { MeasurementsQueryService } from '../services/measurements-query.service.js';
import { HmiService } from '../services/hmi.service.js';
import { MeasurementsIngestionController } from '../controllers/measurements-ingestion.controller.js';
import { MeasurementsDashboardController } from '../controllers/measurements-dashboard.controller.js';
import { AuthHmiMiddleware } from '../middlewares/auth-hmi.middleware.js';
import { AuthUserMiddleware } from '../middlewares/auth-user.middleware.js';
import { TenantContextMiddleware } from '../middlewares/tenant-context.middleware.js';
import { ValidationMiddleware } from '../middlewares/validation.middleware.js';
import { measurementSchemas } from '../validation/schemas.js';

export class MeasurementRoutes {
  private readonly ingestionController: MeasurementsIngestionController;
  private readonly dashboardController: MeasurementsDashboardController;
  private readonly hmiAuth: AuthHmiMiddleware;

  constructor(
    ingestionService: MeasurementsIngestionService,
    hmiService: HmiService,
    queryService: MeasurementsQueryService
  ) {
    this.ingestionController = new MeasurementsIngestionController(ingestionService);
    this.dashboardController = new MeasurementsDashboardController(queryService);
    this.hmiAuth = new AuthHmiMiddleware(hmiService);
  }

  getRouter(): Router {
    const router = Router();

    // HMI ingestion
    router.post(
      '/hmi/data',
      this.hmiAuth.handle,
      TenantContextMiddleware.ensureTenant,
      ValidationMiddleware.body(measurementSchemas.ingest),
      this.ingestionController.ingest
    );

    // Dashboard queries
    router.get(
      '/measurements/inverter',
      AuthUserMiddleware.handle,
      TenantContextMiddleware.ensureTenant,
      ValidationMiddleware.query(measurementSchemas.query),
      this.dashboardController.getInverter
    );
    router.get(
      '/measurements/grid',
      AuthUserMiddleware.handle,
      TenantContextMiddleware.ensureTenant,
      ValidationMiddleware.query(measurementSchemas.query),
      this.dashboardController.getGrid
    );
    router.get(
      '/measurements/generator',
      AuthUserMiddleware.handle,
      TenantContextMiddleware.ensureTenant,
      ValidationMiddleware.query(measurementSchemas.query),
      this.dashboardController.getGenerator
    );

    return router;
  }
}
