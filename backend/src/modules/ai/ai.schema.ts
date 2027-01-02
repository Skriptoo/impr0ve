import { z } from 'zod';

export const topicSchema = z.enum(['javascript', 'typescript', 'react', 'node', 'system-design', 'databases', 'devops']);

export const difficultySchema = z.enum(['junior', 'mid', 'senior']);

export const subtopics: Record<Topic, readonly [string, ...string[]]> = {
  javascript: ['closures', 'the event loop', 'promises and async/await', 'prototypes', 'scope and hoisting', 'array and object methods'],
  typescript: ['generics', 'type narrowing', 'utility types', 'interfaces and type aliases', 'unknown, any and never'],
  react: ['hooks', 'rendering and reconciliation', 'state management', 'effects', 'performance'],
  node: ['the event loop', 'streams', 'modules', 'error handling', 'HTTP servers and middleware'],
  'system-design': ['caching', 'load balancing', 'API design', 'message queues', 'scaling databases'],
  databases: ['indexes', 'transactions', 'normalization', 'joins', 'SQL versus NoSQL'],
  devops: ['CI/CD', 'containers', 'monitoring and logging', 'deployment strategies', 'environment configuration'],
};

export const generateQuestionSchema = z.object({
  topic: topicSchema,
  difficulty: difficultySchema,
});

export const evaluateAnswerSchema = z.object({
  questionId: z.uuid(),
  userAnswer: z.string().trim().min(1).max(5000),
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
