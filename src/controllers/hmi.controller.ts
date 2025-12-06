import { Request, Response } from 'express';
import { HmiService } from '../services/hmi.service.js';
import { ApiResponseBuilder } from '../utils/api-response.js';
import { AsyncHandler } from '../utils/async-handler.js';

export class HmiController {
  constructor(private hmiService: HmiService) {}

  list = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const tenantId =
      req.body?.tenantId ??
      (typeof req.query.tenantId === 'string' ? (req.query.tenantId as string) : undefined) ??
      req.tenantId;
    const hmis = await this.hmiService.listByTenant(tenantId!);
    res.json(ApiResponseBuilder.ok(hmis));
  });

  create = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const tenantId =
      req.body?.tenantId ??
      (typeof req.query.tenantId === 'string' ? (req.query.tenantId as string) : undefined) ??
      req.tenantId;
    const { name, apiKey, location } = req.body;
    const hmi = await this.hmiService.registerHmi({
      name,
      apiKey,
      location,
      tenantId: tenantId!,
    });
    res.status(201).json(ApiResponseBuilder.ok(hmi));
  });

  getById = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const hmi = await this.hmiService.getHmiById(req.params.id);
    res.json(ApiResponseBuilder.ok(hmi));
  });
}
