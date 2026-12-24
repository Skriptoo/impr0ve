import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AiResponseError, HttpError } from '../errors';

export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Invalid request', details: err.issues });
    return;
  }
  if (err instanceof AiResponseError) {
    console.error(err); // contains the model's raw output: log it, never send it
    res.status(502).json({ error: 'AI service returned an invalid response' });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
};
