import { Request, Response } from 'express';
import { MeasurementsIngestionService } from '../services/measurements-ingestion.service.js';
import { ApiResponseBuilder } from '../utils/api-response.js';
import { AsyncHandler } from '../utils/async-handler.js';

export class MeasurementsIngestionController {
  constructor(private ingestionService: MeasurementsIngestionService) {}

  ingest = AsyncHandler.wrap(async (req: Request, res: Response) => {
    await this.ingestionService.ingest({
      tenantId: req.tenantId!,
      hmiId: req.hmiId!,
      timestamp: req.body.timestamp,
      inverter: req.body.inverter,
      grid: req.body.grid,
      generator: req.body.generator,
    });

    res.status(201).json(ApiResponseBuilder.ok(true, 'Data ingested'));
  });
}
