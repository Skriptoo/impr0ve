import { subtopics } from './question.schema';
import type { Difficulty, Question, Topic } from './question.schema';
import { generateQuestionText } from '../ai/ai.service';
import { prisma } from '../../shared/lib/prisma';

const RECENT_QUESTIONS_IN_PROMPT = 20;

const findUnanswered = (userId: string, topic: Topic, difficulty: Difficulty) => {
  return prisma.question.findFirst({
    where: { topic, difficulty, answers: { none: { userId } } },
    orderBy: { createdAt: 'asc' },
  });
};

const pickSubtopic = async (topic: Topic, difficulty: Difficulty): Promise<string> => {
  const groups = await prisma.question.groupBy({ by: ['subtopic'], where: { topic, difficulty }, _count: { _all: true } });
  const counts = new Map(groups.map((group) => [group.subtopic, group._count._all]));

  return subtopics[topic].reduce((least, next) => ((counts.get(next) ?? 0) < (counts.get(least) ?? 0) ? next : least));
};

const createQuestion = async (topic: Topic, difficulty: Difficulty) => {
  const subtopic = await pickSubtopic(topic, difficulty);
  const recent = await prisma.question.findMany({
    where: { topic, difficulty, subtopic },
    orderBy: { createdAt: 'desc' },
    take: RECENT_QUESTIONS_IN_PROMPT,
    select: { text: true },
  });
  const text = await generateQuestionText(
    topic,
    difficulty,
    subtopic,
    recent.map((question) => question.text),
  );

  return prisma.question.create({ data: { topic, difficulty, subtopic, text } });
};

export const getQuestionForUser = async (userId: string, topic: Topic, difficulty: Difficulty): Promise<Question> => {
  const { id, text, createdAt } = (await findUnanswered(userId, topic, difficulty)) ?? (await createQuestion(topic, difficulty));

  return { id, text, topic, difficulty, createdAt: createdAt.toISOString() };
};
