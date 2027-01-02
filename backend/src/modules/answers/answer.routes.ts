import { Router } from 'express';
import * as answerController from './answer.controller';
import { aiRateLimiter } from '../../shared/middleware/rateLimiter';

export const answerRouter = Router();

answerRouter.post('/evaluate', aiRateLimiter, answerController.evaluateAnswer);
