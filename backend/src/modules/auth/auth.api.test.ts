import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../../app';
import { credentials, loginResponseSchema, loginUser, refreshCookieFrom, registerUser } from '../../../test/helpers/auth';
import { prisma } from '../../shared/lib/prisma';

describe('POST /api/auth/register', () => {
  it('creates a user and returns only public fields', async () => {
    const res = await registerUser();

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(String),
      email: credentials.email,
      createdAt: expect.any(String),
    });
  });

  it('normalizes the email (trim + lowercase)', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: '  User@Example.COM ', password: credentials.password });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ email: 'user@example.com' });
  });

  it('returns 409 for a duplicate email', async () => {
    await registerUser();

    const res = await registerUser();

    expect(res.status).toBe(409);
  });

  it('returns 400 for an invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'not-an-email', password: credentials.password });

    expect(res.status).toBe(400);
  });

  it('returns 400 for a too short password', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: credentials.email, password: 'short' });

    expect(res.status).toBe(400);
  });

  it('stores the password as an argon2id hash', async () => {
    await registerUser();

    const user = await prisma.user.findUniqueOrThrow({ where: { email: credentials.email } });

    expect(user.passwordHash).toMatch(/^\$argon2id\$/);
  });
});

describe('POST /api/auth/login', () => {
  it('returns an access token and sets an httpOnly refresh cookie', async () => {
    await registerUser();

    const res = await loginUser();

    expect(res.status).toBe(200);
    expect(loginResponseSchema.parse(res.body).accessToken.length).toBeGreaterThan(0);

    const cookies = res.get('Set-Cookie') ?? [];
    expect(cookies.join('; ')).toContain('refreshToken=');
    expect(cookies.join('; ')).toContain('HttpOnly');
  });

  it('does not expose the refresh token in the body', async () => {
    await registerUser();

    const res = await loginUser();

    expect(res.body).not.toHaveProperty('refreshToken');
  });

  it('returns 401 for a wrong password', async () => {
    await registerUser();

    const res = await loginUser('wrong-password');

    expect(res.status).toBe(401);
  });

  it('answers an unknown email exactly like a wrong password', async () => {
    await registerUser();

    const wrongPassword = await loginUser('wrong-password');
    const unknownEmail = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: credentials.password });

    expect(unknownEmail.status).toBe(wrongPassword.status);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });
});

describe('GET /api/auth/me', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
  });

  it('returns the user for a valid access token', async () => {
    await registerUser();
    const login = await loginUser();
    const { accessToken } = loginResponseSchema.parse(login.body);

    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ user: { email: credentials.email } });
  });
});

describe('POST /api/auth/refresh', () => {
  it('issues a new access token for a valid refresh cookie', async () => {
    await registerUser();
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send(credentials);

    const res = await agent.post('/api/auth/refresh');

    expect(res.status).toBe(200);
    expect(loginResponseSchema.parse(res.body).accessToken.length).toBeGreaterThan(0);
  });

  it('rotates the refresh token on every use', async () => {
    await registerUser();
    const agent = request.agent(app);
    const login = await agent.post('/api/auth/login').send(credentials);

    const refreshed = await agent.post('/api/auth/refresh');

    expect(refreshCookieFrom(refreshed)).not.toBe(refreshCookieFrom(login));
  });

  it('rejects a refresh token that was already used', async () => {
    await registerUser();
    const agent = request.agent(app);
    const login = await agent.post('/api/auth/login').send(credentials);
    const oldCookie = refreshCookieFrom(login);

    await agent.post('/api/auth/refresh');
    const replay = await request(app).post('/api/auth/refresh').set('Cookie', oldCookie);

    expect(replay.status).toBe(401);
  });

  it('returns 401 without a refresh cookie', async () => {
    const res = await request(app).post('/api/auth/refresh');

    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('returns 204 and clears the refresh cookie', async () => {
    await registerUser();
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send(credentials);

    const res = await agent.post('/api/auth/logout');

    expect(res.status).toBe(204);
    expect((res.get('Set-Cookie') ?? []).join('; ')).toContain('refreshToken=;');
  });

  it('revokes the refresh token on the server', async () => {
    await registerUser();
    const agent = request.agent(app);
    const login = await agent.post('/api/auth/login').send(credentials);
    const oldCookie = refreshCookieFrom(login);

    await agent.post('/api/auth/logout');
    const replay = await request(app).post('/api/auth/refresh').set('Cookie', oldCookie);

    expect(replay.status).toBe(401);
  });

  it('is idempotent: returns 204 even without a cookie', async () => {
    const res = await request(app).post('/api/auth/logout');

    expect(res.status).toBe(204);
  });
});
