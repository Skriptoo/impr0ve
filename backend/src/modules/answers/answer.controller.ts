import { authenticated } from '../../shared/middleware/authenticate';
import { evaluateAnswerSchema } from './answer.schema';
import { submitAnswer } from './answer.service';

export const evaluateAnswer = authenticated(async (userId, req, res) => {
  const { questionId, userAnswer } = evaluateAnswerSchema.parse(req.body);
  res.json(await submitAnswer(userId, questionId, userAnswer));
});
