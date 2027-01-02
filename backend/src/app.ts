import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { errorHandler } from './shared/middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { questionRouter } from './modules/questions/question.routes';
import { answerRouter } from './modules/answers/answer.routes';

export const app = express();

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', answerRouter);
app.use('/api', questionRouter);
app.use('/api/auth', authRouter);
app.use(errorHandler);
