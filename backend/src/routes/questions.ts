import { Router } from 'express';
import { generateQuestion } from '../services/ai.service';
import type { Topic, Difficulty } from '../types';

const router = Router();

router.post('/', async (req, res) => {
  const { topic, difficulty } = req.body as { topic?: Topic; difficulty?: Difficulty };

  if (!topic || !difficulty) {
    return res.status(400).json({ error: 'Invalid or missing topic/difficulty' });
  }

  try {
    const question = await generateQuestion(topic, difficulty);
    return res.json(question);
  } catch (err) {
    console.error('Failed to generate question:', err);
    return res.status(500).json({ error: 'Failed to generate question' });
  }
});

export default router;
