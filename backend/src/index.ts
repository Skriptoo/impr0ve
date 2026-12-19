import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import { authRouter } from './routes/auth';
import { aiRouter } from './routes/ai';
import { errorHandler } from './middleware/errorHandler';
import cookieParser from 'cookie-parser';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use('/api', aiRouter);
app.use('/api/auth', authRouter);
app.use(errorHandler);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Backend running → http://localhost:${PORT}`);
});
