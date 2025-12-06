import { HmiRepository } from '../repositories/hmi.repository.js';
import { Hmi } from '../models/hmi.model.js';
import { NotFoundError } from '../errors/not-found-error.js';

export class HmiService {
  constructor(private repository: HmiRepository) {}

  async registerHmi(data: Pick<Hmi, 'name' | 'tenantId' | 'apiKey' | 'location'>): Promise<Hmi> {
    return this.repository.create(data);
  }

  async getHmiById(id: string): Promise<Hmi> {
    const hmi = await this.repository.findById(id);
    if (!hmi) {
      throw new NotFoundError('HMI not found');
    }
    return hmi;
  }

  async validateApiKey(apiKey: string): Promise<Hmi | null> {
    return this.repository.findByApiKey(apiKey);
  }

  async listByTenant(tenantId: string): Promise<Hmi[]> {
    return this.repository.listByTenant(tenantId);
  }
}
