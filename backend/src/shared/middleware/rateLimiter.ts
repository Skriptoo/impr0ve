import { rateLimit } from 'express-rate-limit';
import { RedisReply, RedisStore } from 'rate-limit-redis';
import { redis } from '../lib/redis';

export const rateLimiter = rateLimit({
  windowMs: 1000 * 60,
  limit: 4,
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (command: string, ...args: string[]) => redis.call(command, ...args) as Promise<RedisReply>,
  }),
  message: { error: 'Too many requests, please try in a minute' },
});
