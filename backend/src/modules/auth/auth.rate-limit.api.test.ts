import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { app } from '../../app';
import { credentials, loginUser, registerUser } from '../../../test/helpers/auth';

const repeatLogin = async (times: number, password: string) => {
  for (let attempt = 0; attempt < times; attempt += 1) {
    await loginUser(password);
  }
};

describe('auth rate limiting', () => {
  it('blocks login after 10 failed attempts, even with the right password', async () => {
    await registerUser();
    await repeatLogin(10, 'wrong-password');

    const res = await loginUser();

    expect(res.status).toBe(429);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it('does not count successful logins', async () => {
    await registerUser();
    await repeatLogin(12, credentials.password);

    const res = await loginUser();

    expect(res.status).toBe(200);
  });

  it('blocks the 6th registration from the same address', async () => {
    for (let index = 0; index < 5; index += 1) {
      await request(app)
        .post('/api/auth/register')
        .send({ email: `user${index}@example.com`, password: credentials.password });
    }

    const res = await request(app).post('/api/auth/register').send({ email: 'one-more@example.com', password: credentials.password });

    expect(res.status).toBe(429);
  });
});
