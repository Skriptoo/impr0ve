import type { Topic, Difficulty, EvaluationResult } from '../schemas';
export type { Topic, Difficulty, EvaluationResult } from '../schemas';

export interface Question {
  id: string;
  text: string;
  topic: Topic;
  difficulty: Difficulty;
  createdAt: string;
}

export interface Answer {
  questionId: string;
  userAnswer: string;
  evaluation: EvaluationResult;
  answeredAt: string;
}

export interface Session {
  id: string;
  userId?: string;
  answers: Answer[];
  topics: Topic[];
  startedAt: string;
  updatedAt: string;
}
