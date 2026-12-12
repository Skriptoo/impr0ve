import { Router } from 'express';
import * as aiController from '../controllers/ai.controller';
import { rateLimiter } from '../middleware/rateLimiter';

export const aiRouter = Router();

aiRouter.post('/question', rateLimiter, aiController.generateQuestion);
aiRouter.post('/evaluate', rateLimiter, aiController.evaluateAnswer);
