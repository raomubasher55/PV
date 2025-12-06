import { Tenant, TenantModel } from '../models/tenant.model.js';

export class TenantRepository {
  async create(data: Pick<Tenant, 'name' | 'code'>): Promise<Tenant> {
    return TenantModel.create(data);
  }

  async findById(id: string): Promise<Tenant | null> {
    return TenantModel.findById(id).exec();
  }

  async findByCode(code: string): Promise<Tenant | null> {
    return TenantModel.findOne({ code }).exec();
  }

  async list(): Promise<Tenant[]> {
    return TenantModel.find().exec();
  }

  async listByIds(ids: string[]): Promise<Tenant[]> {
    if (!ids.length) return [];
    return TenantModel.find({ _id: { $in: ids } }).exec();
  }

  async addUser(tenantId: string, userId: string): Promise<void> {
    await TenantModel.updateOne({ _id: tenantId }, { $addToSet: { users: userId } }).exec();
  }
}
