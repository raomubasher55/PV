import { Router } from 'express';
import { UserService } from '../services/user.service.js';
import { UserController } from '../controllers/user.controller.js';
import { AuthUserMiddleware } from '../middlewares/auth-user.middleware.js';
import { ValidationMiddleware } from '../middlewares/validation.middleware.js';
import { userSchemas } from '../validation/schemas.js';

export class UserRoutes {
  private readonly controller: UserController;

  constructor(private userService: UserService) {
    this.controller = new UserController(userService);
  }

  getRouter(): Router {
    const router = Router();
    router.post('/auth/login', ValidationMiddleware.body(userSchemas.login), this.controller.login);
    router.post(
      '/users',
      AuthUserMiddleware.handle,
      AuthUserMiddleware.requireRoles(['admin']),
      ValidationMiddleware.body(userSchemas.create),
      this.controller.createUser
    );
    router.put(
      '/users/:id',
      AuthUserMiddleware.handle,
      AuthUserMiddleware.requireRoles(['admin']),
      ValidationMiddleware.body(userSchemas.update),
      this.controller.updateUser
    );
    return router;
  }
}
