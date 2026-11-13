import bcrypt from 'bcrypt';
import { RegisterInput } from '../schemas/auth.schema';
import { prisma } from '../prisma';
import { Prisma } from '@prisma/client';

export async function registerUser({ email, password }: RegisterInput) {
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    return await prisma.user.create({
      data: { email, passwordHash },
      select: { id: true, email: true, createdAt: true },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      //throw new Error();
    }
    throw err;
  }
}
