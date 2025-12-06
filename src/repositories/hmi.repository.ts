import { Hmi, HmiModel } from '../models/hmi.model.js';

export class HmiRepository {
  async create(data: Pick<Hmi, 'name' | 'tenantId' | 'apiKey' | 'location'>): Promise<Hmi> {
    return HmiModel.create(data);
  }

  async findById(id: string): Promise<Hmi | null> {
    return HmiModel.findById(id).exec();
  }

  async findByApiKey(apiKey: string): Promise<Hmi | null> {
    return HmiModel.findOne({ apiKey }).exec();
  }

  async listByTenant(tenantId: string): Promise<Hmi[]> {
    return HmiModel.find({ tenantId }).exec();
  }
}
