import express from 'express';
import 'dotenv/config';
import helmet from 'helmet';

const app = express();
app.use(helmet());
const PORT = process.env.PORT || 3000;

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Backend running → http://localhost:${PORT}`);
});
