import express from 'express';
import helmet from 'helmet';

const app = express();
app.use(helmet());
const PORT = 4000;

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Backend running → http://localhost:${PORT}`);
});
