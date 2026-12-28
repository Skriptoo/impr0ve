import request from 'supertest';
import { z } from 'zod';

import { app } from '../../src/app';

export const credentials = { email: 'user@example.com', password: 'password123' };

export const loginResponseSchema = z.object({ accessToken: z.string() });

export const registerUser = (email = credentials.email) => request(app).post('/api/auth/register').send({ email, password: credentials.password });

export const loginUser = (password = credentials.password, email = credentials.email) => request(app).post('/api/auth/login').send({ email, password });

export const refreshCookieFrom = (res: request.Response): string => {
  const cookie = (res.get('Set-Cookie') ?? []).find((c) => c.startsWith('refreshToken='));
  const pair = cookie?.split(';')[0];

  if (pair === undefined) {
    throw new Error('Refresh cookie was not set');
  }

  return pair;
};

export const createAccessToken = async (email = credentials.email): Promise<string> => {
  await registerUser(email);
  const res = await loginUser(credentials.password, email);

  return loginResponseSchema.parse(res.body).accessToken;
};
