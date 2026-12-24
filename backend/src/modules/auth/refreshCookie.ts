import type { CookieOptions, Response } from 'express';

export const REFRESH_COOKIE = 'refreshToken';

const baseOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api/auth',
};

const REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export const setRefreshCookie = (res: Response, token: string): void => {
  res.cookie(REFRESH_COOKIE, token, { ...baseOptions, maxAge: REFRESH_MAX_AGE_MS });
};

export const clearRefreshCookie = (res: Response): void => {
  res.clearCookie(REFRESH_COOKIE, baseOptions);
};
