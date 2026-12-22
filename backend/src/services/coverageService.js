import { prisma } from '../lib/prisma.js';
import { httpError } from '../lib/httpError.js';

// ---------- Rules (pure functions, easy to test) ----------

// Status of ONE acceptance criterion, from its review status and its linked test cases.
//   Needs Clarification: the criterion itself is marked "needs clarification" (wins over everything)
//   Covered:             at least one linked test case is Approved
//   Partially Covered:   linked test cases exist, but none is approved yet
//   Not Reviewed:        no links, and the criterion is still "pending review"
//   Not Covered:         no links
export function deriveStatus(reviewStatus, linkedTestCases) {
  if (reviewStatus === 'NEEDS_CLARIFICATION') return 'NEEDS_CLARIFICATION';
  if (linkedTestCases.some((t) => t.reviewStatus === 'APPROVED')) return 'COVERED';
  if (linkedTestCases.length > 0) return 'PARTIALLY_COVERED';
  if (reviewStatus === 'PENDING_REVIEW') return 'NOT_REVIEWED';
  return 'NOT_COVERED';
}

// A manual override (set by QA, with a reason) replaces the calculated status for display.
// It never changes the requirement coverage percentage, which only counts approved linked test cases.
export const effectiveStatus = (calculated, override) => override ?? calculated;

// Requirement coverage = criteria with at least one APPROVED linked test case / all criteria x 100.
export function percent(part, total) {
  return total === 0 ? null : Math.round((part / total) * 1000) / 10;
}

// Metrics about APPROVED test cases only (never mixed with requirement coverage):
//   Execution coverage = approved test cases with at least one PASSED or FAILED run / approved x 100
//   Automation coverage = approved test cases marked AUTOMATED / approved x 100
//   Pass rate = of the executed ones, how many have a latest run (Passed/Failed) that PASSED
// Each test case needs: { automationStatus, executions: [latest Passed/Failed run] }
export function computeTestMetrics(approvedCases) {
  const approved = approvedCases.length;
  const automated = approvedCases.filter((t) => t.automationStatus === 'AUTOMATED').length;
  const executed = approvedCases.filter((t) => t.executions.length > 0);
  const latestPassed = executed.filter((t) => t.executions[0].result === 'PASSED').length;
  return {
    approvedTestCases: approved,
    automatedApproved: automated,
    automationCoverage: percent(automated, approved),
    executedApproved: executed.length,
    executionCoverage: percent(executed.length, approved),
    latestPassed,
    latestFailed: executed.length - latestPassed,
    passRate: percent(latestPassed, executed.length),
  };
}

const emptyCounts = () => ({
  criteria: 0, withApprovedTestCase: 0, overridden: 0,
  covered: 0, partiallyCovered: 0, notCovered: 0, needsClarification: 0, notReviewed: 0,
});
const statusKey = {
  COVERED: 'covered', PARTIALLY_COVERED: 'partiallyCovered', NOT_COVERED: 'notCovered',
  NEEDS_CLARIFICATION: 'needsClarification', NOT_REVIEWED: 'notReviewed',
};

export function countCriteria(list) {
  const counts = emptyCounts();
  for (const c of list) {
    counts.criteria += 1;
    if (c.isOverridden) counts.overridden += 1;
    if (c.approvedCount > 0) counts.withApprovedTestCase += 1;
    counts[statusKey[c.status]] += 1;
  }
  return { ...counts, requirementCoverage: percent(counts.withApprovedTestCase, counts.criteria) };
}

// ---------- Loading data ----------

const storyInfo = { select: { id: true, jiraKey: true, title: true, project: { select: { id: true, key: true } } } };

async function loadCriteria(where) {
  const rows = await prisma.acceptanceCriteria.findMany({
    where,
    orderBy: [{ storyId: 'asc' }, { id: 'asc' }],
    include: {
      story: storyInfo,
      mappings: { select: { testCase: { select: { id: true, code: true, reviewStatus: true } } } },
    },
  });
  return rows.map(({ mappings, ...c }) => {
    const linked = mappings.map((m) => m.testCase);
    const calculatedStatus = deriveStatus(c.reviewStatus, linked);
    return {
      id: c.id, code: c.code, title: c.title, priority: c.priority, reviewStatus: c.reviewStatus,
      storyId: c.storyId, story: c.story,
      linkedCount: linked.length,
      approvedCount: linked.filter((t) => t.reviewStatus === 'APPROVED').length,
      calculatedStatus,
      status: effectiveStatus(calculatedStatus, c.coverageOverride),
      isOverridden: c.coverageOverride != null,
      coverageOverride: c.coverageOverride ?? null,
      coverageOverrideReason: c.coverageOverrideReason ?? null,
      coverageOverrideAt: c.coverageOverrideAt ?? null,
    };
  });
}

// ---------- Summary for the Coverage page ----------

export async function getSummary({ projectId }) {
  const storyWhere = projectId ? { projectId } : {};
  const [criteria, stories, unlinked, testCaseCount, approvedCases] = await Promise.all([
    loadCriteria(projectId ? { story: { projectId } } : {}),
    prisma.story.findMany({ where: storyWhere, orderBy: { id: 'asc' }, select: { id: true, jiraKey: true, title: true, project: { select: { key: true } } } }),
    prisma.testCase.findMany({
      where: { ...(projectId ? { projectId } : {}), mappings: { none: {} } },
      orderBy: { id: 'asc' },
      select: { id: true, code: true, scenario: true, reviewStatus: true, story: { select: { id: true, jiraKey: true } } },
    }),
    prisma.testCase.count({ where: projectId ? { projectId } : {} }),
    prisma.testCase.findMany({
      where: { ...(projectId ? { projectId } : {}), reviewStatus: 'APPROVED' },
      select: {
        automationStatus: true,
        // only the latest real run (Passed or Failed)
        executions: {
          where: { result: { in: ['PASSED', 'FAILED'] } },
          orderBy: [{ executedAt: 'desc' }, { id: 'desc' }],
          take: 1,
          select: { result: true },
        },
      },
    }),
  ]);

  const perStory = stories.map((s) => ({
    id: s.id, jiraKey: s.jiraKey, title: s.title, projectKey: s.project.key,
    ...countCriteria(criteria.filter((c) => c.storyId === s.id)),
  }));

  return {
    totals: { ...countCriteria(criteria), testCases: testCaseCount, unlinkedTestCases: unlinked.length },
    metrics: computeTestMetrics(approvedCases),
    stories: perStory,
    // Everything that is not "Covered" needs attention.
    attention: criteria.filter((c) => c.status !== 'COVERED'),
    unlinkedTestCases: unlinked,
  };
}

// ---------- Matrix for one story ----------

export async function getMatrix(storyId) {
  const story = await prisma.story.findUnique({ where: { id: storyId }, ...storyInfo });
  if (!story) throw httpError(404, 'Story not found.');

  const [criteria, testCases, mappings] = await Promise.all([
    loadCriteria({ storyId }),
    prisma.testCase.findMany({
      where: { storyId },
      orderBy: { id: 'asc' },
      select: { id: true, code: true, scenario: true, reviewStatus: true, subtask: { select: { jiraKey: true } } },
    }),
    prisma.testCaseMapping.findMany({
      where: { acceptanceCriteria: { storyId } },
      select: { acceptanceCriteriaId: true, testCaseId: true },
    }),
  ]);

  return {
    story,
    summary: countCriteria(criteria),
    criteria,
    testCases,
    links: mappings.map((m) => ({ criterionId: m.acceptanceCriteriaId, testCaseId: m.testCaseId })),
  };
}

// ---------- Linking ----------

export async function linkTestCase({ acceptanceCriteriaId, testCaseId }) {
  const [criterion, testCase] = await Promise.all([
    prisma.acceptanceCriteria.findUnique({ where: { id: acceptanceCriteriaId } }),
    prisma.testCase.findUnique({ where: { id: testCaseId } }),
  ]);
  if (!criterion) throw httpError(404, 'Acceptance criterion not found.');
  if (!testCase) throw httpError(404, 'Test case not found.');
  if (criterion.storyId !== testCase.storyId) {
    throw httpError(400, 'A test case can only be linked to criteria of the same story.');
  }
  return prisma.testCaseMapping.create({ data: { acceptanceCriteriaId, testCaseId } });
}

export async function unlinkTestCase({ acceptanceCriteriaId, testCaseId }) {
  const result = await prisma.testCaseMapping.deleteMany({ where: { acceptanceCriteriaId, testCaseId } });
  if (result.count === 0) throw httpError(404, 'That link does not exist.');
}

// For the test case detail page: criteria it covers, and criteria it could still be linked to.
export async function getTestCaseLinks(testCaseId) {
  const testCase = await prisma.testCase.findUnique({ where: { id: testCaseId } });
  if (!testCase) throw httpError(404, 'Test case not found.');
  const [criteria, mappings] = await Promise.all([
    prisma.acceptanceCriteria.findMany({
      where: { storyId: testCase.storyId },
      orderBy: { id: 'asc' },
      select: { id: true, code: true, title: true },
    }),
    prisma.testCaseMapping.findMany({ where: { testCaseId }, select: { acceptanceCriteriaId: true } }),
  ]);
  const linkedIds = new Set(mappings.map((m) => m.acceptanceCriteriaId));
  return {
    linked: criteria.filter((c) => linkedIds.has(c.id)),
    available: criteria.filter((c) => !linkedIds.has(c.id)),
  };
}

// ---------- Scenario coverage ----------
// QA chooses which scenario categories (test types) apply to each criterion.
// A category is covered when at least one APPROVED linked test case has that test type.
// Criteria with no categories chosen are "not assessed" and left out of the percentage.

const TEST_TYPE_ORDER = [
  'POSITIVE', 'NEGATIVE', 'BOUNDARY_VALUE', 'VALIDATION', 'FUNCTIONAL',
  'SECURITY', 'PERMISSION_ROLE_BASED', 'ERROR_HANDLING', 'INTEGRATION', 'UI_UX',
];
const byOrder = (a, b) => TEST_TYPE_ORDER.indexOf(a) - TEST_TYPE_ORDER.indexOf(b);

export function scenarioBreakdown(applicableTypes, linkedTestCases) {
  const approvedTypes = new Set(linkedTestCases.filter((t) => t.reviewStatus === 'APPROVED').map((t) => t.testType));
  const applicable = [...applicableTypes].sort(byOrder);
  return {
    applicable,
    covered: applicable.filter((t) => approvedTypes.has(t)),
    missing: applicable.filter((t) => !approvedTypes.has(t)),
    assessed: applicable.length > 0,
  };
}

export function countScenarios(list) {
  const applicableCategories = list.reduce((n, c) => n + c.applicable.length, 0);
  const coveredCategories = list.reduce((n, c) => n + c.covered.length, 0);
  return {
    criteria: list.length,
    assessed: list.filter((c) => c.assessed).length,
    notAssessed: list.filter((c) => !c.assessed).length,
    applicableCategories,
    coveredCategories,
    scenarioCoverage: percent(coveredCategories, applicableCategories),
  };
}

export async function getScenarioCoverage({ projectId, storyId }) {
  const where = storyId ? { storyId } : projectId ? { story: { projectId } } : {};
  const rows = await prisma.acceptanceCriteria.findMany({
    where,
    orderBy: [{ storyId: 'asc' }, { id: 'asc' }],
    include: {
      story: storyInfo,
      scenarioCategories: { select: { testType: true } },
      mappings: { select: { testCase: { select: { reviewStatus: true, testType: true } } } },
    },
  });
  const criteria = rows.map((c) => ({
    id: c.id, code: c.code, title: c.title, storyId: c.storyId, story: c.story,
    ...scenarioBreakdown(c.scenarioCategories.map((x) => x.testType), c.mappings.map((m) => m.testCase)),
  }));
  return { totals: countScenarios(criteria), criteria };
}

export async function setScenarioCategories(criterionId, testTypes) {
  const criterion = await prisma.acceptanceCriteria.findUnique({ where: { id: criterionId } });
  if (!criterion) throw httpError(404, 'Acceptance criterion not found.');
  const unique = [...new Set(testTypes)].sort(byOrder);
  await prisma.acceptanceCriteria.update({
    where: { id: criterionId },
    data: { scenarioCategories: { deleteMany: {}, create: unique.map((testType) => ({ testType })) } },
  });
  return { testTypes: unique };
}

// ---------- Manual overrides ----------

export async function setCoverageOverride(criterionId, { status, reason }) {
  const [row] = await loadCriteria({ id: criterionId });
  if (!row) throw httpError(404, 'Acceptance criterion not found.');

  if (status && status === row.calculatedStatus) {
    throw httpError(400, `The calculated status is already "${status}", so no override is needed.`);
  }
  if (!status && !row.isOverridden) throw httpError(400, 'There is no override to remove.');

  const data = status
    ? { coverageOverride: status, coverageOverrideReason: reason, coverageOverrideAt: new Date() }
    : { coverageOverride: null, coverageOverrideReason: null, coverageOverrideAt: null };

  // Change and history are saved together, or not at all.
  await prisma.$transaction([
    prisma.acceptanceCriteria.update({ where: { id: criterionId }, data }),
    prisma.coverageOverrideHistory.create({
      data: {
        acceptanceCriteriaId: criterionId,
        previousOverride: row.coverageOverride,
        newOverride: status,
        calculatedStatus: row.calculatedStatus,
        reason: reason ?? null,
      },
    }),
  ]);
  const [updated] = await loadCriteria({ id: criterionId });
  return updated;
}

export async function getOverrideHistory(criterionId) {
  const criterion = await prisma.acceptanceCriteria.findUnique({ where: { id: criterionId } });
  if (!criterion) throw httpError(404, 'Acceptance criterion not found.');
  return prisma.coverageOverrideHistory.findMany({
    where: { acceptanceCriteriaId: criterionId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
}
