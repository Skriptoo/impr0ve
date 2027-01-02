import { z } from 'zod';

export const evaluateAnswerSchema = z.object({
  questionId: z.uuid(),
  userAnswer: z.string().trim().min(1).max(5000),
});
