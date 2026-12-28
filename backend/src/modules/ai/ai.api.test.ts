import { ApiError } from '@google/genai';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createAccessToken } from '../../../test/helpers/auth';
import { app } from '../../app';

const { generateContent } = vi.hoisted(() => ({
  generateContent: vi.fn<(params: { model: string; contents: string }) => Promise<{ text?: string }>>(),
}));

vi.mock('@google/genai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@google/genai')>();

  class FakeGoogleGenAI {
    models = { generateContent };
  }

  return { ...actual, GoogleGenAI: FakeGoogleGenAI };
});

const questionBody = { topic: 'javascript', difficulty: 'mid' };
const evaluationBody = { questionText: 'What is a closure?', userAnswer: 'my answer' };

const validEvaluation = {
  score: 80,
  whatWasGood: 'Clear definition.',
  whatWasMissing: 'No example.',
  exampleAnswer: 'A closure is a function that remembers its scope.',
  tips: ['Give an example', 'Mention memory'],
};

const authedPost = async (path: string, body: object) => {
  const token = await createAccessToken();

  return request(app).post(path).set('Authorization', `Bearer ${token}`).send(body);
};

describe('AI routes', () => {
  beforeEach(() => {
    generateContent.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('POST /api/question', () => {
    it('returns 401 without a token and never calls the model', async () => {
      const res = await request(app).post('/api/question').send(questionBody);

      expect(res.status).toBe(401);
      expect(generateContent).not.toHaveBeenCalled();
    });

    it('returns 400 for an invalid topic and never calls the model', async () => {
      const res = await authedPost('/api/question', { topic: 'cobol', difficulty: 'mid' });

      expect(res.status).toBe(400);
      expect(generateContent).not.toHaveBeenCalled();
    });

    it('returns a well-formed question', async () => {
      generateContent.mockResolvedValueOnce({ text: '{"text":"What is a closure?"}' });

      const res = await authedPost('/api/question', questionBody);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: expect.any(String),
        text: 'What is a closure?',
        topic: 'javascript',
        difficulty: 'mid',
        createdAt: expect.any(String),
      });
    });

    it('accepts JSON wrapped in markdown fences', async () => {
      generateContent.mockResolvedValueOnce({ text: '```json\n{"text":"What is hoisting?"}\n```' });

      const res = await authedPost('/api/question', questionBody);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ text: 'What is hoisting?' });
    });

    it('returns 502 without leaking raw output when the model returns invalid JSON', async () => {
      generateContent.mockResolvedValueOnce({ text: 'SECRET-RAW-OUTPUT, not json' });

      const res = await authedPost('/api/question', questionBody);

      expect(res.status).toBe(502);
      expect(res.body).toEqual({ error: 'AI service returned an invalid response' });
      expect(JSON.stringify(res.body)).not.toContain('SECRET-RAW-OUTPUT');
    });

    it('returns 502 when the JSON has the wrong shape', async () => {
      generateContent.mockResolvedValueOnce({ text: '{"unexpected":true}' });

      const res = await authedPost('/api/question', questionBody);

      expect(res.status).toBe(502);
    });

    it('falls back to the second model when the first is overloaded', async () => {
      generateContent
        .mockRejectedValueOnce(new ApiError({ message: 'overloaded', status: 503 }))
        .mockResolvedValueOnce({ text: '{"text":"What is a promise?"}' });

      const res = await authedPost('/api/question', questionBody);

      expect(res.status).toBe(200);
      expect(generateContent).toHaveBeenCalledTimes(2);
      expect(generateContent).toHaveBeenNthCalledWith(1, expect.objectContaining({ model: 'test-model-a' }));
      expect(generateContent).toHaveBeenNthCalledWith(2, expect.objectContaining({ model: 'test-model-b' }));
    });

    it('returns 503 when every model is overloaded', async () => {
      generateContent.mockRejectedValue(new ApiError({ message: 'overloaded', status: 503 }));

      const res = await authedPost('/api/question', questionBody);

      expect(res.status).toBe(503);
      expect(generateContent).toHaveBeenCalledTimes(2);
    });

    it('returns 429 when the last model is rate limited', async () => {
      generateContent.mockRejectedValue(new ApiError({ message: 'quota', status: 429 }));

      const res = await authedPost('/api/question', questionBody);

      expect(res.status).toBe(429);
    });

    it('does not fall back on an unexpected error', async () => {
      generateContent.mockRejectedValueOnce(new Error('boom'));

      const res = await authedPost('/api/question', questionBody);

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Something went wrong' });
      expect(generateContent).toHaveBeenCalledTimes(1);
    });
  });

  describe('POST /api/evaluate', () => {
    it('returns 400 for an empty answer', async () => {
      const res = await authedPost('/api/evaluate', { questionText: 'What is a closure?', userAnswer: '' });

      expect(res.status).toBe(400);
      expect(generateContent).not.toHaveBeenCalled();
    });

    it('returns the evaluation', async () => {
      generateContent.mockResolvedValueOnce({ text: JSON.stringify(validEvaluation) });

      const res = await authedPost('/api/evaluate', evaluationBody);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(validEvaluation);
    });

    it('wraps the user answer in <answer> tags inside the prompt', async () => {
      generateContent.mockResolvedValueOnce({ text: JSON.stringify(validEvaluation) });

      await authedPost('/api/evaluate', evaluationBody);

      expect(generateContent).toHaveBeenCalledWith(expect.objectContaining({ contents: expect.stringContaining('<answer>my answer</answer>') }));
    });

    it('returns 502 when the score is out of range', async () => {
      generateContent.mockResolvedValueOnce({ text: JSON.stringify({ ...validEvaluation, score: 150 }) });

      const res = await authedPost('/api/evaluate', evaluationBody);

      expect(res.status).toBe(502);
    });
  });
  describe('AI rate limiting', () => {
    const postQuestionWith = (token: string) => request(app).post('/api/question').set('Authorization', `Bearer ${token}`).send(questionBody);

    it('limits each user separately, not per IP', async () => {
      generateContent.mockResolvedValue({ text: '{"text":"What is a closure?"}' });
      const tokenA = await createAccessToken('a@example.com');
      const tokenB = await createAccessToken('b@example.com');

      for (let attempt = 0; attempt < 6; attempt += 1) {
        await postQuestionWith(tokenA);
      }
      const blockedA = await postQuestionWith(tokenA);
      const allowedB = await postQuestionWith(tokenB);

      expect(blockedA.status).toBe(429);
      expect(allowedB.status).toBe(200);
    });
  });
});
