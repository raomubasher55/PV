import { Request, Response } from 'express';
import { UserService } from '../services/user.service.js';
import { ApiResponseBuilder } from '../utils/api-response.js';
import { AsyncHandler } from '../utils/async-handler.js';
import { ValidationError } from '../errors/validation-error.js';
import { logger } from '../logger/logger.js';

export class UserController {
  constructor(private userService: UserService) {}

  login = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await this.userService.login(email, password);
    res.json(ApiResponseBuilder.ok(result, 'Login successful'));
  });

  registerPublic = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const { email, password, tenantId, role } = req.body;
    const user = await this.userService.registerUserPublic(email, password, tenantId, role);
    res.status(201).json(ApiResponseBuilder.ok(user, 'User registered'));
  });

  createUser = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const tenantId = req.tenantId ?? req.body?.tenantId;
    if (!tenantId) {
      throw new ValidationError('Tenant context required');
    }
    const { email, password, role } = req.body;
    const user = await this.userService.createUser(tenantId, email, password, role);
    res.status(201).json(ApiResponseBuilder.ok(user, 'User created'));
  });

  updateUser = AsyncHandler.wrap(async (req: Request, res: Response) => {
    const tenantId =  req.body?.tenantId;
    const { email, password, role, tenantId: targetTenantId } = req.body;
    const user = await this.userService.updateUser(tenantId, req.params.id, {
      email,
      password,
      role,
      tenantId: targetTenantId,
    });
    res.json(ApiResponseBuilder.ok(user, 'User updated'));
  });
}
