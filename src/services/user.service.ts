import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';
import { UserRepository } from '../repositories/user.repository.js';
import { ValidationError } from '../errors/validation-error.js';
import { AuthError } from '../errors/auth-error.js';
import { config } from '../config/env.config.js';
import { NotFoundError } from '../errors/not-found-error.js';
import { logger } from '../logger/logger.js';

export class UserService {
  constructor(private repository: UserRepository) {}

  async createUser(tenantId: string, email: string, password: string, role: User['role']): Promise<User> {
    const existing = await this.repository.findByEmail(email);
    if (existing) {
      throw new ValidationError('Email already in use');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    return this.repository.create({ tenantIds: [tenantId], email, passwordHash, role });
  }

  async registerUserPublic(
    email: string,
    password: string,
    tenantId?: string,
    role: User['role'] = 'viewer'
  ): Promise<User> {
    const existing = await this.repository.findByEmail(email);
    if (existing) {
      throw new ValidationError('Email already in use');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const tenantIds = tenantId ? [tenantId] : [];
    return this.repository.create({ tenantIds, email, passwordHash, role });
  }

  async updateUser(
    tenantContext: string | undefined,
    id: string | undefined,
    payload: Partial<Pick<User, 'email' | 'passwordHash' | 'role'> & { password?: string; tenantId?: string }>
  ): Promise<User> {
    let user: User | null = null;

    if (id) {
      user = await this.repository.findById(id);
    }

    if (!user && payload.email) {
      user = await this.repository.findByEmail(payload.email);
    }

    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (tenantContext && user.tenantIds && user.tenantIds.length > 0) {
      const match = user.tenantIds.map((t) => t.toString()).includes(tenantContext.toString());
      if (!match) {
        throw new NotFoundError('User not found');
      }
    }

    if (payload.email && payload.email !== user.email) {
      const existing = await this.repository.findByEmail(payload.email);
      if (existing && existing.id !== user.id) {
        throw new ValidationError('Email already in use');
      }
      user.email = payload.email;
    }

    if (payload.role) {
      user.role = payload.role;
    }

    if (payload.tenantId) {
      const current = user.tenantIds ? user.tenantIds.map((t) => t.toString()) : [];
      if (!current.includes(payload.tenantId)) {
        current.push(payload.tenantId);
        user.tenantIds = current;
      }
    }

    if (payload.password) {
      user.passwordHash = await bcrypt.hash(payload.password, 10);
    }

    await user.save();
    return user;
  }

  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const user = await this.repository.findByEmail(email);
    if (!user) {
      throw new AuthError('Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new AuthError('Invalid credentials');
    }

    const tenantIds = user.tenantIds ? user.tenantIds.map((t) => t.toString()) : [];
    const tenantId = tenantIds[0] ?? null;
    const role = user.role || 'viewer';

    const token = jwt.sign(
      { userId: user._id.toString(), tenantIds, tenantId, role },
      config.jwtSecret,
      { expiresIn: '30d' }
    );

    return { token, user };
  }
}
