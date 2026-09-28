import express, { NextFunction } from 'express';
import 'dotenv/config';
import helmet from 'helmet';
import questionsRouter from './routes/questions';
import evaluateRouter from './routes/evaluate';

const app = express();
app.use(helmet());
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.use('/api/questions', questionsRouter);
app.use('/api/evaluate', evaluateRouter);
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
