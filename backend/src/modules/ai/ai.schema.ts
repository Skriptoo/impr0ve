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

export const evaluationResultSchema = z.object({
  score: z.number().min(0).max(100),
  whatWasGood: z.string(),
  whatWasMissing: z.string(),
  exampleAnswer: z.string(),
  tips: z.array(z.string()),
});

export const questionTextSchema = z.object({
  text: z.string().min(1),
});

export type EvaluationResult = z.infer<typeof evaluationResultSchema>;
export type Topic = z.infer<typeof topicSchema>;
export type Difficulty = z.infer<typeof difficultySchema>;

export interface Question {
  id: string;
  text: string;
  topic: Topic;
  difficulty: Difficulty;
  createdAt: string;
}
