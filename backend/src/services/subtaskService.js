import { prisma } from '../lib/prisma.js';
import { httpError } from '../lib/httpError.js';

export async function createSubtask(storyId, data) {
  const story = await prisma.story.findUnique({ where: { id: storyId } });
  if (!story) throw httpError(404, 'Story not found.');
  return prisma.subtask.create({ data: { ...data, storyId } });
}

export function updateSubtask(id, data) {
  return prisma.subtask.update({ where: { id }, data });
}

// Test cases linked to this subtask are NOT deleted; they stay on the story.
export function deleteSubtask(id) {
  return prisma.subtask.delete({ where: { id } });
}
