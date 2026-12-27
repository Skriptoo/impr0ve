import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { AiResponseError, EmailTakenError, UnauthorizedError } from '../errors';
import { errorHandler } from './errorHandler';

const appThatThrows = (thrower: () => void) => {
  const app = express();
  app.get('/boom', () => {
    thrower();
  });
  app.use(errorHandler);
  return app;
};

describe('errorHandler', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps an HttpError to its status and safe message', async () => {
    const res = await request(
      appThatThrows(() => {
        throw new EmailTakenError();
      }),
    ).get('/boom');

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: expect.any(String) });
  });

  it('returns 401 for UnauthorizedError', async () => {
    const res = await request(
      appThatThrows(() => {
        throw new UnauthorizedError();
      }),
    ).get('/boom');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Unauthorized' });
  });

  it('returns 400 with details for a ZodError', async () => {
    const res = await request(
      appThatThrows(() => {
        z.string().parse(123);
      }),
    ).get('/boom');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid request', details: expect.any(Array) });
  });

  it('hides raw model output behind a 502', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const res = await request(
      appThatThrows(() => {
        throw new AiResponseError('raw model output: SECRET-PAYLOAD');
      }),
    ).get('/boom');

    expect(res.status).toBe(502);
    expect(res.body).toEqual({ error: 'AI service returned an invalid response' });
    expect(JSON.stringify(res.body)).not.toContain('SECRET-PAYLOAD');
  });

  it('hides unexpected errors behind a generic 500', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const res = await request(
      appThatThrows(() => {
        throw new Error('connection to db at 10.0.0.5 failed');
      }),
    ).get('/boom');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Something went wrong' });
    expect(JSON.stringify(res.body)).not.toContain('10.0.0.5');
  });
});
