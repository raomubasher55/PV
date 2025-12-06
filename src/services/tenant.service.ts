import { TenantRepository } from '../repositories/tenant.repository.js';
import { Tenant } from '../models/tenant.model.js';
import { NotFoundError } from '../errors/not-found-error.js';
import { UserRepository } from '../repositories/user.repository.js';

export class TenantService {
  constructor(private repository: TenantRepository, private userRepository: UserRepository) {}

  async createTenant(name: string, code: string, userId?: string): Promise<Tenant> {
    const tenant = await this.repository.create({ name, code });
    if (userId) {
      await this.repository.addUser(tenant.id, userId);
      await this.userRepository.addTenant(userId, tenant.id);
    }
    return tenant;
  }

  async getTenantById(id: string): Promise<Tenant> {
    const tenant = await this.repository.findById(id);
    if (!tenant) {
      throw new NotFoundError('Tenant not found');
    }
    return tenant;
  }

  async listTenants(): Promise<Tenant[]> {
    return this.repository.list();
  }

  async listTenantsForUser(userId: string): Promise<Tenant[]> {
    const user = await this.userRepository.findById(userId);
    if (!user || !user.tenantIds) {
      return [];
    }
    const ids = user.tenantIds.map((t) => t.toString());
    return this.repository.listByIds(ids);
  }

  async assignUserToTenant(tenantId: string, userId: string): Promise<void> {
    await this.repository.addUser(tenantId, userId);
    await this.userRepository.addTenant(userId, tenantId);
  }
}
