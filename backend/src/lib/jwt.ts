import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { UnauthorizedError } from '../errors';

const payloadSchema = z.object({ sub: z.string() });

const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
};

const JWT_SECRET = requireEnv('JWT_SECRET');

export function signAccessToken(userId: string): string {
  return jwt.sign({}, JWT_SECRET, { subject: userId, expiresIn: '15m' });
}

export function verifyAccessToken(token: string): string {
  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    const parsed = payloadSchema.safeParse(payload);
    if (!parsed.success) {
      throw new UnauthorizedError();
    }
    return parsed.data.sub;
  } catch {
    throw new UnauthorizedError();
  }
}
