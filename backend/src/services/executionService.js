import { prisma } from '../lib/prisma.js';
import { httpError } from '../lib/httpError.js';

export async function listExecutions(testCaseId) {
  const testCase = await prisma.testCase.findUnique({ where: { id: testCaseId } });
  if (!testCase) throw httpError(404, 'Test case not found.');
  return prisma.testExecution.findMany({
    where: { testCaseId },
    orderBy: [{ executedAt: 'desc' }, { id: 'desc' }],
  });
}

export async function createExecution(testCaseId, data) {
  const testCase = await prisma.testCase.findUnique({ where: { id: testCaseId } });
  if (!testCase) throw httpError(404, 'Test case not found.');
  return prisma.testExecution.create({ data: { ...data, testCaseId } });
}

export function deleteExecution(id) {
  return prisma.testExecution.delete({ where: { id } });
}
