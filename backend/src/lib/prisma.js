import { PrismaClient } from '@prisma/client';

// One shared Prisma client for the whole backend.
export const prisma = new PrismaClient();
