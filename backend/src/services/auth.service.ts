import bcrypt from 'bcrypt';
import { LoginInput, RegisterInput } from '../schemas/auth.schema';
import { prisma } from '../lib/prisma';
import { Prisma } from '../generated/prisma/client';
import { EmailTakenError, InvalidCredentialsError, UnauthorizedError } from '../errors';
import { signAccessToken } from '../lib/jwt';

export async function registerUser({ email, password }: RegisterInput) {
  const passwordHash = await bcrypt.hash(password, 12);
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
const DUMMY_HASH = bcrypt.hashSync('dummy-password', 12);

export async function loginUser({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    throw new InvalidCredentialsError();
  }
  return { user: { id: user.id, email: user.email }, accessToken: signAccessToken(user.id) };
}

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
