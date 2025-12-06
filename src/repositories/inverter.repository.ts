import { InverterReading, InverterReadingModel } from '../models/inverter-reading.model.js';

export class InverterRepository {
  async create(reading: Partial<InverterReading>): Promise<InverterReading> {
    return InverterReadingModel.create(reading);
  }

  async listByTenant(tenantId: string, hmiId?: string, limit = 100): Promise<InverterReading[]> {
    const query: Record<string, unknown> = { tenantId };
    if (hmiId) query.hmiId = hmiId;
    return InverterReadingModel.find(query).sort({ timestamp: -1 }).limit(limit).exec();
  }
}
