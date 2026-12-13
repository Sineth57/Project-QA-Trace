import { prisma } from '../lib/prisma.js';
import { httpError } from '../lib/httpError.js';

const countsInclude = { _count: { select: { subtasks: true, acceptanceCriteria: true, testCases: true } } };
const projectSummary = { select: { id: true, name: true, key: true } };

export function listStories({ projectId, search, status }) {
  const where = {};
  if (projectId) where.projectId = projectId;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { jiraKey: { contains: search, mode: 'insensitive' } },
    ];
  }
  return prisma.story.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { project: projectSummary, ...countsInclude },
  });
}

export async function getStory(id) {
  const story = await prisma.story.findUnique({
    where: { id },
    include: {
      project: projectSummary,
      subtasks: { orderBy: { createdAt: 'asc' } },
      acceptanceCriteria: { orderBy: { id: 'asc' } },
      ...countsInclude,
    },
  });
  if (!story) throw httpError(404, 'Story not found.');
  return story;
}

export async function createStory(data) {
  const project = await prisma.project.findUnique({ where: { id: data.projectId } });
  if (!project) throw httpError(404, 'Project not found.');
  return prisma.story.create({ data });
}

export function updateStory(id, data) {
  return prisma.story.update({ where: { id }, data });
}

export function deleteStory(id) {
  return prisma.story.delete({ where: { id } });
}
