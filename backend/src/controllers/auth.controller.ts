import { RequestHandler } from 'express';
import * as authService from '../services/auth.service';
import { loginSchema, refreshCookieSchema, registerSchema } from '../schemas/auth.schema';
import { authenticated } from '../middleware/authenticate';
import { clearRefreshCookie, setRefreshCookie } from '../lib/refreshCookie';
import { UnauthorizedError } from '../errors';

export const register: RequestHandler = async (req, res) => {
  const parsed = registerSchema.parse(req.body);
  const user = await authService.registerUser(parsed);
  res.status(201).json(user);
};

export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);
  const { refreshToken, ...session } = await authService.loginUser(input);
  setRefreshCookie(res, refreshToken);
  res.json(session);
};

export const refresh: RequestHandler = async (req, res) => {
  const cookie = refreshCookieSchema.safeParse(req.cookies);
  if (!cookie.success) {
    throw new UnauthorizedError();
  }
  const { accessToken, refreshToken } = await authService.refreshSession(cookie.data.refreshToken);
  setRefreshCookie(res, refreshToken);
  res.json({ accessToken });
};

export const logout: RequestHandler = async (req, res) => {
  const cookie = refreshCookieSchema.safeParse(req.cookies);
  if (cookie.success) {
    await authService.logoutUser(cookie.data.refreshToken);
  }
  clearRefreshCookie(res);
  res.status(204).end();
};

export const getUser = authenticated(async (userId, _req, res) => {
  const user = await authService.getUserById(userId);
  res.json({ user });
});
