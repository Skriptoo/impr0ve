export type Difficulty = 'junior' | 'mid' | 'senior';

export type Topic = 'javascript' | 'typescript' | 'react' | 'node' | 'system-design' | 'databases' | 'devops';

export interface Question {
  id: string;
  text: string;
  topic: Topic;
  difficulty: Difficulty;
  createdAt: string;
}

export interface EvaluationResult {
  score: number;
  whatWasGood: string;
  whatWasMissing: string;
  exampleAnswer: string;
  tips: string[];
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
