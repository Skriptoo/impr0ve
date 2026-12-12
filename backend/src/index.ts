import 'dotenv/config';
import express, { NextFunction } from 'express';
import helmet from 'helmet';
import questionsRouter from './routes/questions';
import evaluateRouter from './routes/evaluate';
import { authRouter } from './routes/auth';
import { rateLimiter } from './middleware/rateLimiter';
import { aiRouter } from './routes/ai';

const app = express();
app.use(helmet());
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.use('/api/questions', rateLimiter, questionsRouter);
app.use('/api/evaluate', rateLimiter, evaluateRouter);
app.use('/api', aiRouter);
app.use('/auth', authRouter);

app.use((err: Error, req: express.Request, res: express.Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Backend running → http://localhost:${PORT}`);
});
