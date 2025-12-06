import { GeneratorReading, GeneratorReadingModel } from '../models/generator-reading.model.js';

export class GeneratorRepository {
  async create(reading: Partial<GeneratorReading>): Promise<GeneratorReading> {
    return GeneratorReadingModel.create(reading);
  }

  async listByTenant(tenantId: string, hmiId?: string, limit = 100): Promise<GeneratorReading[]> {
    const query: Record<string, unknown> = { tenantId };
    if (hmiId) query.hmiId = hmiId;
    return GeneratorReadingModel.find(query).sort({ timestamp: -1 }).limit(limit).exec();
  }
}
