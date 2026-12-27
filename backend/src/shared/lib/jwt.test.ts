import jwt from 'jsonwebtoken';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { UnauthorizedError } from '../errors';
import { signAccessToken, verifyAccessToken } from './jwt';

describe('access tokens', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the user id from a token it signed', () => {
    const token = signAccessToken('user-1');

    expect(verifyAccessToken(token)).toBe('user-1');
  });

  it('rejects a malformed token', () => {
    expect(() => verifyAccessToken('not-a-jwt')).toThrow(UnauthorizedError);
  });

  it('rejects a token signed with a different secret', () => {
    const forged = jwt.sign({}, 'some-other-secret', { subject: 'user-1' });

    expect(() => verifyAccessToken(forged)).toThrow(UnauthorizedError);
  });

  it('rejects an unsigned token (alg none)', () => {
    const unsigned = jwt.sign({}, '', { algorithm: 'none', subject: 'user-1' });

    expect(() => verifyAccessToken(unsigned)).toThrow(UnauthorizedError);
  });

  it('rejects an expired token', () => {
    const token = signAccessToken('user-1');

    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 16 * 60 * 1000);

    expect(() => verifyAccessToken(token)).toThrow(UnauthorizedError);
  });
});
