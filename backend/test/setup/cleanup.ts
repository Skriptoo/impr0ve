import { afterAll, beforeEach } from 'vitest';
import { redis } from '../../src/shared/lib/redis';
import { prisma } from '../../src/shared/lib/prisma';

beforeEach(async () => {
  await prisma.user.deleteMany();
  await prisma.question.deleteMany();
  await redis.flushdb();
});

afterAll(async () => {
  await prisma.$disconnect();
  redis.disconnect();
});
