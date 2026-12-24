import { afterAll, beforeEach } from 'vitest';
import { redis } from '../src/lib/redis';
import { prisma } from '../src/lib/prisma';

beforeEach(async () => {
  await prisma.user.deleteMany();
  await redis.flushdb();
});

afterAll(async () => {
  await prisma.$disconnect();
  redis.disconnect();
});
