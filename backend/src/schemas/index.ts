import { z } from 'zod';

export const topicSchema = z.enum(['javascript', 'typescript', 'react', 'node', 'system-design', 'databases', 'devops']);

export const difficultySchema = z.enum(['junior', 'mid', 'senior']);

export const generateQuestionSchema = z.object({
  topic: topicSchema,
  difficulty: difficultySchema,
});

export const evaluateAnswerSchema = z.object({
  questionText: z.string().min(1),
  userAnswer: z.string().min(1),
});

export type Topic = z.infer<typeof topicSchema>;
export type Difficulty = z.infer<typeof difficultySchema>;
