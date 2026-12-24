import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler';
import { aiRouter } from './routes/ai';
import { authRouter } from './routes/auth';

export const app = express();

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', aiRouter);
app.use('/api/auth', authRouter);
app.use(errorHandler);
