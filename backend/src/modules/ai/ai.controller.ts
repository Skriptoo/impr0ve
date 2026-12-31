import { authenticated } from '../../shared/middleware/authenticate';
import { evaluateAnswerSchema, generateQuestionSchema } from './ai.schema';
import * as aiService from './ai.service';
import { getQuestionForUser } from './question.service';

export const generateQuestion = authenticated(async (userId, req, res) => {
  const { topic, difficulty } = generateQuestionSchema.parse(req.body);
  res.json(await getQuestionForUser(userId, topic, difficulty));
});

export const evaluateAnswer = authenticated(async (_userId, req, res) => {
  const { questionText, userAnswer } = evaluateAnswerSchema.parse(req.body);
  res.json(await aiService.evaluateAnswer(questionText, userAnswer));
});
