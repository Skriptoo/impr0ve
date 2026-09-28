import { Router } from 'express';
import { evaluateAnswerSchema } from '../schemas';
import { evaluateAnswer } from '../services/ai.service';

const router = Router();

router.post('/', async (req, res) => {
  const parseResult = evaluateAnswerSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({ error: 'Invalid request body', details: parseResult.error.issues });
  }

  const { questionText, userAnswer } = parseResult.data;

  try {
    const evaluation = await evaluateAnswer(questionText, userAnswer);
    return res.json(evaluation);
  } catch (err) {
    console.error('Failed to evaluate answer:', err);
    return res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

export default router;
