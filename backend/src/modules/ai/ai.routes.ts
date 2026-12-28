import { Router } from 'express';
import * as aiController from './ai.controller';
import { aiRateLimiter } from '../../shared/middleware/rateLimiter';

export const aiRouter = Router();

aiRouter.post('/question', aiRateLimiter, aiController.generateQuestion);
aiRouter.post('/evaluate', aiRateLimiter, aiController.evaluateAnswer);
