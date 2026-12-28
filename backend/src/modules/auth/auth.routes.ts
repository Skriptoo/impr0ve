import { Router } from 'express';
import * as authController from './auth.controller';
import { loginRateLimiter, registerRateLimiter } from '../../shared/middleware/rateLimiter';

export const authRouter = Router();
authRouter.post('/register', registerRateLimiter, authController.register);
authRouter.post('/login', loginRateLimiter, authController.login);
authRouter.post('/refresh', authController.refresh);
authRouter.post('/logout', authController.logout);
authRouter.get('/me', authController.getUser);
