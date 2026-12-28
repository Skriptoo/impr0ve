import { rateLimit } from 'express-rate-limit';
import { RedisReply, RedisStore } from 'rate-limit-redis';
import { redis } from '../lib/redis';

interface LimiterOptions {
  prefix: string;
  windowMs: number;
  limit: number;
  message: string;
  skipSuccessfulRequests?: boolean;
}

const createRateLimiter = ({ prefix, windowMs, limit, message, skipSuccessfulRequests }: LimiterOptions) => {
  return rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests,
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
      prefix: `rl:${prefix}:`,
      sendCommand: (command: string, ...args: string[]) => redis.call(command, ...args) as Promise<RedisReply>,
    }),
    message: { error: message },
  });
};

export const aiRateLimiter = createRateLimiter({
  prefix: 'ai',
  windowMs: 60_000,
  limit: 4,
  message: 'Too many requests, please try in a minute',
});

export const loginRateLimiter = createRateLimiter({
  prefix: 'login',
  windowMs: 15 * 60_000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts, please try again later',
});

export const registerRateLimiter = createRateLimiter({
  prefix: 'register',
  windowMs: 60 * 60_000,
  limit: 5,
  message: 'Too many sign-ups from this address, please try again later',
});
