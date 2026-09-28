import { Router } from 'express';
import { generateQuestion } from '../services/ai.service';
import { generateQuestionSchema } from '../schemas';

const router = Router();

router.post('/', async (req, res) => {
  const parseResult = generateQuestionSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({ error: 'Invalid request body', details: parseResult.error.issues });
  }

  const { topic, difficulty } = parseResult.data;

  try {
    const question = await generateQuestion(topic, difficulty);
    return res.json(question);
  } catch (err) {
    console.error('Failed to generate question:', err);
    return res.status(500).json({ error: 'Failed to generate question' });
  }
});

export default router;
