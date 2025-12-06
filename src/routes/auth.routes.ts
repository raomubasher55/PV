import { Router } from 'express';
import { UserService } from '../services/user.service.js';
import { UserController } from '../controllers/user.controller.js';
import { ValidationMiddleware } from '../middlewares/validation.middleware.js';
import { userSchemas } from '../validation/schemas.js';

export class AuthRoutes {
  private readonly controller: UserController;

  constructor(userService: UserService) {
    this.controller = new UserController(userService);
  }

  getRouter(): Router {
    const router = Router();
    router.post('/auth/login', ValidationMiddleware.body(userSchemas.login), this.controller.login);
    router.post('/auth/register', ValidationMiddleware.body(userSchemas.register), this.controller.registerPublic);
    return router;
  }
}
