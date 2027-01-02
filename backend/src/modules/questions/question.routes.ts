import { Router } from 'express';
import * as questionController from './question.controller';
import { aiRateLimiter } from '../../shared/middleware/rateLimiter';

export const questionRouter = Router();

questionRouter.post('/question', aiRateLimiter, questionController.generateQuestion);
