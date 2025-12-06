import { User, UserModel } from '../models/user.model.js';

export class UserRepository {
  async create(data: Partial<User>): Promise<User> {
    return UserModel.create(data);
  }

  async findByEmail(email: string): Promise<User | null> {
    return UserModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<User | null> {
    return UserModel.findById(id).exec();
  }

  async addTenant(userId: string, tenantId: string): Promise<void> {
    await UserModel.updateOne({ _id: userId }, { $addToSet: { tenantIds: tenantId } }).exec();
  }
}
