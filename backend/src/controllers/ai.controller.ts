import { authenticated } from '../middleware/authenticate';
import { evaluateAnswerSchema, generateQuestionSchema } from '../schemas/ai.schema';
import * as aiService from '../services/ai.service';

export const generateQuestion = authenticated(async (_userId, req, res) => {
  const { topic, difficulty } = generateQuestionSchema.parse(req.body);
  res.json(await aiService.generateQuestion(topic, difficulty));
});

export const evaluateAnswer = authenticated(async (_userId, req, res) => {
  const { questionText, userAnswer } = evaluateAnswerSchema.parse(req.body);
  res.json(await aiService.evaluateAnswer(questionText, userAnswer));
});
