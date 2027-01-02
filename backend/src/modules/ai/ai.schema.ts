import { z } from 'zod';

export const evaluationResultSchema = z.object({
  score: z.number().min(0).max(100),
  whatWasGood: z.string().min(1),
  whatWasMissing: z.string().min(1),
  exampleAnswer: z.string(),
  tips: z.array(z.string()),
});

export const questionTextSchema = z.object({
  text: z.string().min(1),
});

export type EvaluationResult = z.infer<typeof evaluationResultSchema>;
