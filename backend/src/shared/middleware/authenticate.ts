import type { Request, RequestHandler, Response } from 'express';
import { UnauthorizedError } from '../errors';
import { verifyAccessToken } from '../lib/jwt';

type AuthedHandler = (userId: string, req: Request, res: Response) => Promise<void>;

const BEARER_PREFIX = 'Bearer ';
const getBearerToken = (req: Request): string => {
  const header = req.headers.authorization;
  if (!header?.startsWith(BEARER_PREFIX)) {
    throw new UnauthorizedError();
  }
  return header.slice(BEARER_PREFIX.length);
};

export const getAuthenticatedUserId = (req: Request): string => {
  return verifyAccessToken(getBearerToken(req));
};

export const authenticated = (handler: AuthedHandler): RequestHandler => {
  return async (req, res) => {
    await handler(getAuthenticatedUserId(req), req, res);
  };
};
