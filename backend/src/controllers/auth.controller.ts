import { RequestHandler } from 'express';
import * as authService from '../services/auth.service';
//import { registerUser } from '../services/auth.service';

export const register: RequestHandler = async (req, res) => {
  const result = await authService.registerUser(req.body);
  res.status(201).json(result);
};

/*
export const login: RequestHandler = async (req, res) => {
  const result = await authService.login(req.body);
  res.json(result);
};

export const me: RequestHandler = async (req, res) => {
  const user = await authService.getUserById(req.userId);
  res.json({ user });
};

 */
