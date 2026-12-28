import argon2 from 'argon2';
import { LoginInput, RegisterInput } from './auth.schema';
import { prisma } from '../../shared/lib/prisma';
import { Prisma } from '../../generated/prisma/client';
import { EmailTakenError, InvalidCredentialsError, UnauthorizedError } from '../../shared/errors';
import { signAccessToken } from '../../shared/lib/jwt';
import { consumeRefreshToken, issueRefreshToken, revokeRefreshToken } from './refreshTokens';

const HASH_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

const DUMMY_HASH = argon2.hash('dummy-password', HASH_OPTIONS);

export async function registerUser({ email, password }: RegisterInput) {
  const passwordHash = await argon2.hash(password, HASH_OPTIONS);
  try {
    return await prisma.user.create({
      data: { email, passwordHash },
      select: { id: true, email: true, createdAt: true },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new EmailTakenError();
    }
    throw err;
  }
}

export async function loginUser({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await argon2.verify(user?.passwordHash ?? (await DUMMY_HASH), password);
  if (!user || !valid) {
    throw new InvalidCredentialsError();
  }
  return {
    user: { id: user.id, email: user.email },
    accessToken: signAccessToken(user.id),
    refreshToken: await issueRefreshToken(user.id),
  };
}

export const refreshSession = async (refreshToken: string) => {
  const userId = await consumeRefreshToken(refreshToken);
  if (!userId) {
    throw new UnauthorizedError();
  }
  await getUserById(userId);
  return {
    accessToken: signAccessToken(userId),
    refreshToken: await issueRefreshToken(userId),
  };
};

export const logoutUser = async (refreshToken: string): Promise<void> => {
  await revokeRefreshToken(refreshToken);
};

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, createdAt: true },
  });
  if (!user) {
    throw new UnauthorizedError();
  }
  return user;
}
