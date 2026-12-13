import { prisma } from '../lib/prisma.js';
import { httpError } from '../lib/httpError.js';

const storySummary = {
  select: { id: true, jiraKey: true, title: true, project: { select: { id: true, key: true } } },
};

export function listCriteria({ projectId, storyId, search, priority, reviewStatus }) {
  const where = {};
  if (storyId) where.storyId = storyId;
  if (projectId) where.story = { projectId };
  if (priority) where.priority = priority;
  if (reviewStatus) where.reviewStatus = reviewStatus;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { code: { contains: search, mode: 'insensitive' } },
    ];
  }
  return prisma.acceptanceCriteria.findMany({
    where,
    orderBy: [{ storyId: 'asc' }, { id: 'asc' }],
    include: { story: storySummary },
  });
}

// Next code for a story: AC01, AC02, ... (AC100 after AC99).
// Codes of deleted criteria are not reused while a higher number exists.
async function nextCode(storyId) {
  const existing = await prisma.acceptanceCriteria.findMany({
    where: { storyId },
    select: { code: true },
  });
  const highest = existing.reduce((max, { code }) => Math.max(max, parseInt(code.slice(2), 10) || 0), 0);
  return `AC${String(highest + 1).padStart(2, '0')}`;
}

export async function createCriteria(storyId, data) {
  const story = await prisma.story.findUnique({ where: { id: storyId } });
  if (!story) throw httpError(404, 'Story not found.');
  const code = await nextCode(storyId);
  return prisma.acceptanceCriteria.create({ data: { ...data, storyId, code } });
}

export function updateCriteria(id, data) {
  return prisma.acceptanceCriteria.update({ where: { id }, data });
}

export function deleteCriteria(id) {
  return prisma.acceptanceCriteria.delete({ where: { id } });
}
