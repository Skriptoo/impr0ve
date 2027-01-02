import { authenticated } from '../../shared/middleware/authenticate';
import { evaluateAnswerSchema, generateQuestionSchema } from './ai.schema';
import { getQuestionForUser } from './question.service';
import { submitAnswer } from './answer.service';

export const generateQuestion = authenticated(async (userId, req, res) => {
  const { topic, difficulty } = generateQuestionSchema.parse(req.body);
  res.json(await getQuestionForUser(userId, topic, difficulty));
});

export const evaluateAnswer = authenticated(async (userId, req, res) => {
  const { questionId, userAnswer } = evaluateAnswerSchema.parse(req.body);
  res.json(await submitAnswer(userId, questionId, userAnswer));
});
