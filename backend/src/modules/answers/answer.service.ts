import { evaluateAnswer } from '../ai/ai.service';
import type { EvaluationResult } from '../ai/ai.schema';
import { prisma } from '../../shared/lib/prisma';
import { QuestionNotFoundError } from '../../shared/errors';

export const submitAnswer = async (userId: string, questionId: string, userAnswer: string): Promise<EvaluationResult> => {
  const question = await prisma.question.findUnique({ where: { id: questionId }, select: { text: true } });
  if (!question) {
    throw new QuestionNotFoundError();
  }

  const evaluation = await evaluateAnswer(question.text, userAnswer);
  await prisma.answer.create({ data: { ...evaluation, userId, questionId, userAnswer } });

  return evaluation;
};
