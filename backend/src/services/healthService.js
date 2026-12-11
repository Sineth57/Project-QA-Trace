import { prisma } from '../lib/prisma.js';

// Checks that the database answers and returns a few real numbers.
export async function getHealthStatus() {
  const result = { api: 'ok', database: 'error', databaseMessage: null, totalProjects: null };
  try {
    await prisma.$queryRaw`SELECT 1`;
    result.database = 'ok';
    result.totalProjects = await prisma.project.count();
  } catch (err) {
    // Keep the message short and never include connection strings or passwords.
    const tableMissing = err.code === 'P2021';
    result.databaseMessage = tableMissing
      ? 'Database is reachable but migrations have not been run yet.'
      : 'Cannot connect to the database. Is Docker running?';
    if (tableMissing) result.database = 'ok';
  }
  return result;
}
