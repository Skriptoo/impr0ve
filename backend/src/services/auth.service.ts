import bcrypt from 'bcrypt';
import { RegisterInput } from '../schemas/auth.schema';
import { prisma } from '../prisma';
import { Prisma } from '../generated/prisma/client';

export async function registerUser({ email, password }: RegisterInput) {
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    return await prisma.user.create({
      data: { email, passwordHash },
      select: { id: true, email: true, createdAt: true },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      //throw new Error('Error has occurred when trying to register user');
    }
    throw err;
  }
}

/*
export async function loginUser({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user !== null && (await bcrypt.compare(password, user.passwordHash));
  if (!user || !valid) throw new InvalidCredentialsError(); // same error for both cases
}

 */
