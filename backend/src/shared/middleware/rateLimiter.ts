import type { Request } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { RedisReply, RedisStore } from 'rate-limit-redis';

import { UnauthorizedError } from '../errors';
import { redis } from '../lib/redis';
import { getAuthenticatedUserId } from './authenticate';

interface LimiterOptions {
  prefix: string;
  windowMs: number;
  limit: number;
  message: string;
  skipSuccessfulRequests?: boolean;
  keyGenerator?: (req: Request) => string;
}

const createRateLimiter = ({ prefix, windowMs, limit, message, skipSuccessfulRequests, keyGenerator }: LimiterOptions) => {
  return rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests,
    keyGenerator,
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
      prefix: `rl:${prefix}:`,
      sendCommand: (command: string, ...args: string[]) => redis.call(command, ...args) as Promise<RedisReply>,
    }),
    message: { error: message },
  });
};

const userOrIpKey = (req: Request): string => {
  try {
    return `user:${getAuthenticatedUserId(req)}`;
  } catch (err) {
    if (!(err instanceof UnauthorizedError)) {
      throw err;
    }
    return `ip:${ipKeyGenerator(req.ip ?? 'unknown')}`;
  }
};

export const aiRateLimiter = createRateLimiter({
  prefix: 'ai',
  windowMs: 60_000,
  limit: 6,
  keyGenerator: userOrIpKey,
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
