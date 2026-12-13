import { prisma } from '../lib/prisma.js';
import { httpError } from '../lib/httpError.js';

const listInclude = {
  story: { select: { id: true, jiraKey: true } },
  subtask: { select: { id: true, jiraKey: true } },
  _count: { select: { steps: true } },
};

const detailInclude = {
  project: { select: { id: true, name: true, key: true } },
  story: { select: { id: true, jiraKey: true, title: true } },
  subtask: { select: { id: true, jiraKey: true, title: true } },
  steps: { orderBy: { stepNumber: 'asc' } },
};

// Steps arrive as a list; their position becomes the step number.
const toStepRows = (steps) =>
  steps.map((s, i) => ({ stepNumber: i + 1, action: s.action, expectedResult: s.expectedResult ?? null }));

export function listTestCases({ projectId, storyId, search, testType, priority, reviewStatus, automationStatus }) {
  const where = {};
  if (projectId) where.projectId = projectId;
  if (storyId) where.storyId = storyId;
  if (testType) where.testType = testType;
  if (priority) where.priority = priority;
  if (reviewStatus) where.reviewStatus = reviewStatus;
  if (automationStatus) where.automationStatus = automationStatus;
  if (search) {
    where.OR = [
      { scenario: { contains: search, mode: 'insensitive' } },
      { code: { contains: search, mode: 'insensitive' } },
    ];
  }
  return prisma.testCase.findMany({ where, orderBy: [{ projectId: 'asc' }, { id: 'asc' }], include: listInclude });
}

export async function getTestCase(id) {
  const testCase = await prisma.testCase.findUnique({ where: { id }, include: detailInclude });
  if (!testCase) throw httpError(404, 'Test case not found.');
  return testCase;
}

// Next code inside a project: TC001, TC002, ...
async function nextCode(projectId) {
  const existing = await prisma.testCase.findMany({ where: { projectId }, select: { code: true } });
  const highest = existing.reduce((max, { code }) => Math.max(max, parseInt(code.slice(2), 10) || 0), 0);
  return `TC${String(highest + 1).padStart(3, '0')}`;
}

// A subtask is only allowed if it belongs to the same story.
async function checkSubtask(subtaskId, storyId) {
  if (!subtaskId) return;
  const subtask = await prisma.subtask.findUnique({ where: { id: subtaskId } });
  if (!subtask || subtask.storyId !== storyId) {
    throw httpError(400, 'The selected subtask does not belong to this story.');
  }
}

export async function createTestCase({ steps, ...data }) {
  const story = await prisma.story.findUnique({ where: { id: data.storyId } });
  if (!story) throw httpError(404, 'Story not found.');
  await checkSubtask(data.subtaskId, story.id);
  const code = await nextCode(story.projectId);
  return prisma.testCase.create({
    data: { ...data, projectId: story.projectId, code, steps: { create: toStepRows(steps) } },
    include: detailInclude,
  });
}

export async function updateTestCase(id, { steps, ...data }) {
  const current = await prisma.testCase.findUnique({ where: { id } });
  if (!current) throw httpError(404, 'Test case not found.');
  if (data.subtaskId !== undefined) await checkSubtask(data.subtaskId, current.storyId);
  const update = { ...data };
  // Replacing the step list: remove the old steps and create the new ones in one safe operation.
  if (steps) update.steps = { deleteMany: {}, create: toStepRows(steps) };
  return prisma.testCase.update({ where: { id }, data: update, include: detailInclude });
}

export function deleteTestCase(id) {
  return prisma.testCase.delete({ where: { id } });
}

// The copy starts as "pending review" and "not automated", because it is a new test case.
export async function duplicateTestCase(id) {
  const original = await getTestCase(id);
  const code = await nextCode(original.project.id);
  return prisma.testCase.create({
    data: {
      projectId: original.project.id,
      storyId: original.story.id,
      subtaskId: original.subtask?.id ?? null,
      code,
      scenario: `${original.scenario} (copy)`.slice(0, 300),
      preconditions: original.preconditions,
      testData: original.testData,
      expectedResult: original.expectedResult,
      testType: original.testType,
      priority: original.priority,
      automationSuitability: original.automationSuitability,
      steps: { create: toStepRows(original.steps) },
    },
    include: detailInclude,
  });
}

export async function bulkUpdate(ids, changes) {
  const result = await prisma.testCase.updateMany({ where: { id: { in: ids } }, data: changes });
  return { updated: result.count };
}

export async function bulkDelete(ids) {
  const result = await prisma.testCase.deleteMany({ where: { id: { in: ids } } });
  return { deleted: result.count };
}
