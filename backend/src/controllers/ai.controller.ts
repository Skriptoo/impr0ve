import { RequestHandler } from 'express';
import { evaluateAnswerSchema, generateQuestionSchema } from '../schemas/ai.schema';
import * as aiService from '../services/ai.service';

export const generateQuestion: RequestHandler = async (req, res) => {
  const parseResult = generateQuestionSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({ error: 'Invalid request body', details: parseResult.error.issues });
  }

  const { topic, difficulty } = parseResult.data;

  try {
    const question = await aiService.generateQuestion(topic, difficulty);
    return res.json(question);
  } catch (err) {
    console.error('Failed to generate question:', err);
    return res.status(500).json({ error: 'Failed to generate question' });
  }
};

export const evaluateAnswer: RequestHandler = async (req, res) => {
  const parseResult = evaluateAnswerSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({ error: 'Invalid request body', details: parseResult.error.issues });
  }

  const { questionText, userAnswer } = parseResult.data;

  try {
    return res.json(await aiService.evaluateAnswer(questionText, userAnswer));
  } catch (err) {
    console.error('Failed to evaluate answer:', err);
    return res.status(500).json({ error: 'Failed to evaluate answer' });
  }
};
