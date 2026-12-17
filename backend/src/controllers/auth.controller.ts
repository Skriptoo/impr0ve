import { RequestHandler } from 'express';
import * as authService from '../services/auth.service';
import { loginSchema, registerSchema } from '../schemas/auth.schema';
import { authenticated } from '../middleware/authenticate';

export const register: RequestHandler = async (req, res) => {
  const parsed = registerSchema.parse(req.body);
  const user = await authService.registerUser(parsed);
  res.status(201).json(user);
};

export const login: RequestHandler = async (req, res) => {
  const parsed = loginSchema.parse(req.body);
  res.json(await authService.loginUser(parsed));
};

export const getUser = authenticated(async (userId, _req, res) => {
  const user = await authService.getUserById(userId);
  res.json({ user });
});
