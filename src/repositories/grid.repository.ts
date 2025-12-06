import { GridReading, GridReadingModel } from '../models/grid-reading.model.js';

export class GridRepository {
  async create(reading: Partial<GridReading>): Promise<GridReading> {
    return GridReadingModel.create(reading);
  }

  async listByTenant(tenantId: string, hmiId?: string, limit = 100): Promise<GridReading[]> {
    const query: Record<string, unknown> = { tenantId };
    if (hmiId) query.hmiId = hmiId;
    return GridReadingModel.find(query).sort({ timestamp: -1 }).limit(limit).exec();
  }
}
