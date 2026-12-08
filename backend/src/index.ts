import express, { NextFunction } from 'express';
import 'dotenv/config';
import helmet from 'helmet';
import { authRouter } from './routes/auth';
import { aiRouter } from './routes/ai';

const app = express();
app.use(helmet());
app.use(express.json());
const PORT = process.env.PORT || 3001;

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
