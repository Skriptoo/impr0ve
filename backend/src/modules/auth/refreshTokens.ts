import { createHash, randomBytes } from 'node:crypto';
import { redis } from '../../shared/lib/redis';

const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');
const keyFor = (token: string): string => `refresh:${hashToken(token)}`;

export const issueRefreshToken = async (userId: string): Promise<string> => {
  const token = randomBytes(32).toString('hex');
  await redis.set(keyFor(token), userId, 'EX', REFRESH_TTL_SECONDS);
  return token;
};

export const consumeRefreshToken = async (token: string): Promise<string | null> => redis.getdel(keyFor(token));

export const revokeRefreshToken = async (token: string): Promise<void> => {
  await redis.del(keyFor(token));
};
