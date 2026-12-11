import { prisma } from '../lib/prisma.js';
import { httpError } from '../lib/httpError.js';

export function listProjects({ search, status }) {
  const where = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { key: { contains: search, mode: 'insensitive' } },
    ];
  }
  return prisma.project.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { stories: true, testCases: true } } },
  });
}

// Counts everything that lives under a project. Used for the detail page
// and for the "this will also delete..." warning.
export async function getProjectStats(id) {
  const [stories, subtasks, acceptanceCriteria, testCases] = await Promise.all([
    prisma.story.count({ where: { projectId: id } }),
    prisma.subtask.count({ where: { story: { projectId: id } } }),
    prisma.acceptanceCriteria.count({ where: { story: { projectId: id } } }),
    prisma.testCase.count({ where: { projectId: id } }),
  ]);
  return { stories, subtasks, acceptanceCriteria, testCases };
}

export async function getProject(id) {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) throw httpError(404, 'Project not found.');
  return { ...project, stats: await getProjectStats(id) };
}

export function createProject(data) {
  return prisma.project.create({ data });
}

// Prisma throws code P2025 if the id does not exist; the error handler turns it into a 404.
export function updateProject(id, data) {
  return prisma.project.update({ where: { id }, data });
}

export function deleteProject(id) {
  return prisma.project.delete({ where: { id } });
}
