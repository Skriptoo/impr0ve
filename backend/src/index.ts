import express from 'express';
import 'dotenv/config';
import helmet from 'helmet';
import questionsRouter from './routes/questions';

const app = express();
app.use(helmet());
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.use('/api/questions', questionsRouter);

app.use((err: Error, req: express.Request, res: express.Response) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Backend running → http://localhost:${PORT}`);
});
