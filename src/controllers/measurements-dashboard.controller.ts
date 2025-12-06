import { Request, Response } from 'express';
import { MeasurementsQueryService } from '../services/measurements-query.service.js';
import { ApiResponseBuilder } from '../utils/api-response.js';
import { AsyncHandler } from '../utils/async-handler.js';

export class MeasurementsDashboardController {
  constructor(private queryService: MeasurementsQueryService) {}

  getInverter = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const tenantId =
      (typeof req.query.tenantId === 'string' ? (req.query.tenantId as string) : undefined) ??
      req.tenantId;
    const { hmiId, limit } = req.query;
    const readings = await this.queryService.getInverterReadings(
      tenantId!,
      typeof hmiId === 'string' ? hmiId : undefined,
      limit ? Number(limit) : undefined
    );
    res.json(ApiResponseBuilder.ok(readings));
  });

  getGrid = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const tenantId =
      (typeof req.query.tenantId === 'string' ? (req.query.tenantId as string) : undefined) ??
      req.tenantId;
    const { hmiId, limit } = req.query;
    const readings = await this.queryService.getGridReadings(
      tenantId!,
      typeof hmiId === 'string' ? hmiId : undefined,
      limit ? Number(limit) : undefined
    );
    res.json(ApiResponseBuilder.ok(readings));
  });

  getGenerator = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const tenantId =
      (typeof req.query.tenantId === 'string' ? (req.query.tenantId as string) : undefined) ??
      req.tenantId;
    const { hmiId, limit } = req.query;
    const readings = await this.queryService.getGeneratorReadings(
      tenantId!,
      typeof hmiId === 'string' ? hmiId : undefined,
      limit ? Number(limit) : undefined
    );
    res.json(ApiResponseBuilder.ok(readings));
  });
}
