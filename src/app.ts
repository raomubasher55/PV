import express from 'express';
import { logger } from './logger/logger.js';
import { config } from './config/env.config.js';
import { ErrorHandler } from './middlewares/error-handler.middleware.js';
import { NotFoundMiddleware } from './middlewares/not-found.middleware.js';
import { TenantRepository } from './repositories/tenant.repository.js';
import { TenantService } from './services/tenant.service.js';
import { HmiRepository } from './repositories/hmi.repository.js';
import { HmiService } from './services/hmi.service.js';
import { UserRepository } from './repositories/user.repository.js';
import { UserService } from './services/user.service.js';
import { InverterRepository } from './repositories/inverter.repository.js';
import { GridRepository } from './repositories/grid.repository.js';
import { GeneratorRepository } from './repositories/generator.repository.js';
import { MeasurementsIngestionService } from './services/measurements-ingestion.service.js';
import { MeasurementsQueryService } from './services/measurements-query.service.js';
import { ApiRoutes } from './routes/index.js';

logger.setLevel(config.logLevel);

const userRepository = new UserRepository();
const tenantService = new TenantService(new TenantRepository(), userRepository);
const hmiService = new HmiService(new HmiRepository());
const userService = new UserService(userRepository);
const inverterRepository = new InverterRepository();
const gridRepository = new GridRepository();
const generatorRepository = new GeneratorRepository();

const ingestionService = new MeasurementsIngestionService(
  inverterRepository,
  gridRepository,
  generatorRepository
);
const queryService = new MeasurementsQueryService(inverterRepository, gridRepository, generatorRepository);

export const app = express();

app.use(express.json());

const routes = new ApiRoutes({
  tenantService,
  userService,
  hmiService,
  ingestionService,
  queryService,
});

app.use('/api', routes.getRouter());

// 404 handler for unmatched routes
app.use(NotFoundMiddleware.handle);

app.use(ErrorHandler.handle);
