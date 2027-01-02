import { authenticated } from '../../shared/middleware/authenticate';
import { generateQuestionSchema } from './question.schema';
import { getQuestionForUser } from './question.service';

export const generateQuestion = authenticated(async (userId, req, res) => {
  const { topic, difficulty } = generateQuestionSchema.parse(req.body);
  res.json(await getQuestionForUser(userId, topic, difficulty));
});
