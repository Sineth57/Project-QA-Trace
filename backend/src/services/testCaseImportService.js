import { prisma } from '../lib/prisma.js';
import { createTestCaseSchema } from '../validators/testCaseValidator.js';

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

// ---------- Turning text from a sheet into our fixed values ----------

const ENUM_ALIASES = {
  testType: {
    positive: 'POSITIVE', negative: 'NEGATIVE', boundaryvalue: 'BOUNDARY_VALUE', boundary: 'BOUNDARY_VALUE',
    validation: 'VALIDATION', functional: 'FUNCTIONAL', security: 'SECURITY',
    permissionrolebased: 'PERMISSION_ROLE_BASED', permission: 'PERMISSION_ROLE_BASED',
    rolebased: 'PERMISSION_ROLE_BASED', permissionrole: 'PERMISSION_ROLE_BASED',
    errorhandling: 'ERROR_HANDLING', error: 'ERROR_HANDLING', integration: 'INTEGRATION',
    uiux: 'UI_UX', ui: 'UI_UX', ux: 'UI_UX',
  },
  priority: { low: 'LOW', medium: 'MEDIUM', med: 'MEDIUM', high: 'HIGH', critical: 'CRITICAL' },
  automationSuitability: {
    suitable: 'SUITABLE', yes: 'SUITABLE', true: 'SUITABLE',
    partiallysuitable: 'PARTIALLY_SUITABLE', partial: 'PARTIALLY_SUITABLE', maybe: 'PARTIALLY_SUITABLE',
    notsuitable: 'NOT_SUITABLE', no: 'NOT_SUITABLE', false: 'NOT_SUITABLE',
  },
  automationStatus: {
    notautomated: 'NOT_AUTOMATED', no: 'NOT_AUTOMATED', manual: 'NOT_AUTOMATED', planned: 'PLANNED',
    automated: 'AUTOMATED', yes: 'AUTOMATED', automationfailed: 'AUTOMATION_FAILED', failed: 'AUTOMATION_FAILED',
  },
};
const FIELD_LABELS = {
  testType: 'Test type', priority: 'Priority',
  automationSuitability: 'Automation suitability', automationStatus: 'Automation status',
};

// Removes a leading "1." "2)" "3 -" from a step.
const stripNumber = (text) => text.replace(/^\s*\d+\s*[.):\-]\s*/, '').trim();

// "1. Open page\n2. Enter data"  or  "1. Open page 2. Enter data"  or one step per line.
export function splitSteps(text) {
  if (!text) return [];
  let lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 1 && /^\s*1\s*[.)]\s/.test(lines[0]) && /\s2\s*[.)]\s/.test(lines[0])) {
    lines = lines[0].split(/\s+(?=\d+\s*[.)]\s)/);
  }
  return lines.map(stripNumber).filter(Boolean);
}

// ---------- Building test case candidates from rows ----------

async function loadContext(rows, storyIds) {
  const stories = await prisma.story.findMany({ include: { subtasks: true } });
  const wanted = new Set(storyIds.filter(Boolean));
  const existing = await prisma.testCase.findMany({
    where: { storyId: { in: stories.map((s) => s.id) } },
    select: { storyId: true, scenario: true, code: true },
  });
  const existingByKey = new Map(existing.map((t) => [`${t.storyId}|${norm(t.scenario)}`, t.code]));
  return { stories, existingByKey, wanted };
}

export async function buildCandidates({ rows, mapping, storyId }) {
  const { stories, existingByKey } = await loadContext(rows, [storyId]);
  const storyByKey = new Map(stories.map((s) => [s.jiraKey.toUpperCase(), s]));
  const storyById = new Map(stories.map((s) => [s.id, s]));
  const multiRow = mapping.stepAction != null;

  const cell = (row, field) => {
    const index = mapping[field];
    return index == null ? '' : (row.cells[index] ?? '').trim();
  };
  // For fields that sit once per test case: take the first non-empty value in the group.
  const firstValue = (group, field) => group.map((r) => cell(r, field)).find((v) => v !== '') ?? '';

  // 1. Group rows into test cases
  const groups = [];
  for (const row of rows) {
    const startsNew = !multiRow || (mapping.externalId != null ? cell(row, 'externalId') !== '' : cell(row, 'scenario') !== '');
    if (!startsNew && groups.length > 0) groups[groups.length - 1].push(row);
    else groups.push([row]);
  }

  // 2. Build and check each test case
  const seenInFile = new Map();
  return groups.map((group, index) => {
    const errors = [];
    const warnings = [];

    // Story
    const storyKey = firstValue(group, 'story');
    let story = storyId ? storyById.get(storyId) : null;
    if (mapping.story != null && storyKey) {
      story = storyByKey.get(storyKey.toUpperCase()) || null;
      if (!story) errors.push(`Story ${storyKey} was not found in QA Trace.`);
    } else if (!story) {
      errors.push('No story chosen. Pick a default story or map a Story column.');
    }

    // Subtask (optional; ignored with a warning if it does not fit)
    let subtaskId = null;
    const subtaskKey = firstValue(group, 'subtask');
    if (subtaskKey && story) {
      const sub = story.subtasks.find((s) => s.jiraKey.toUpperCase() === subtaskKey.toUpperCase());
      if (sub) subtaskId = sub.id;
      else warnings.push(`Subtask ${subtaskKey} does not belong to ${story.jiraKey}, so it was left empty.`);
    }

    // Fixed-value fields (type, priority, ...)
    const enums = {};
    for (const field of ['testType', 'priority', 'automationSuitability', 'automationStatus']) {
      const raw = firstValue(group, field);
      if (!raw) continue;
      const value = ENUM_ALIASES[field][norm(raw)];
      if (value) enums[field] = value;
      else warnings.push(`${FIELD_LABELS[field]} "${raw}" is not recognised, so the default is used.`);
    }

    // Steps
    let steps = [];
    if (multiRow) {
      steps = group
        .map((r) => ({ action: stripNumber(cell(r, 'stepAction')), expectedResult: cell(r, 'stepExpected') }))
        .filter((s) => s.action !== '');
    } else {
      steps = splitSteps(cell(group[0], 'steps')).map((action) => ({ action, expectedResult: '' }));
    }

    // Expected result (fall back to the last step's expected result, and say so)
    let expectedResult = firstValue(group, 'expectedResult');
    if (!expectedResult) {
      const lastExpected = [...steps].reverse().find((s) => s.expectedResult)?.expectedResult;
      if (lastExpected) {
        expectedResult = lastExpected;
        warnings.push('No overall expected result found; the last step\'s expected result was used.');
      }
    }

    const scenario = firstValue(group, 'scenario');
    const data = {
      storyId: story?.id,
      subtaskId,
      scenario,
      preconditions: firstValue(group, 'preconditions'),
      testData: firstValue(group, 'testData'),
      expectedResult,
      steps,
      ...enums,
    };

    // Same rules as the normal "New test case" form
    const parsed = createTestCaseSchema.safeParse(data);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'storyId') continue; // already explained above
        const where = issue.path[0] === 'steps' && typeof issue.path[1] === 'number' ? `Step ${issue.path[1] + 1}` : null;
        const field = { scenario: 'Scenario', expectedResult: 'Expected result', steps: 'Steps', storyId: 'Story' }[issue.path[0]] || issue.path[0];
        errors.push(`${where || field}: ${issue.message}`);
      }
    }

    // Duplicates (a warning only; you decide in the preview)
    let duplicateOf = null;
    if (story && scenario) {
      const key = `${story.id}|${norm(scenario)}`;
      if (existingByKey.has(key)) {
        duplicateOf = existingByKey.get(key);
        warnings.push(`Looks like a duplicate of existing test case ${duplicateOf}.`);
      } else if (seenInFile.has(key)) {
        duplicateOf = `row ${seenInFile.get(key)}`;
        warnings.push(`Same scenario as the test case starting at row ${seenInFile.get(key)} in this file.`);
      } else {
        seenInFile.set(key, group[0].rowNumber);
      }
    }

    return {
      index,
      rowNumbers: group.map((r) => r.rowNumber),
      storyKey: story?.jiraKey ?? storyKey ?? '',
      scenario,
      stepCount: steps.length,
      testType: enums.testType ?? null,
      priority: enums.priority ?? null,
      errors,
      warnings,
      valid: errors.length === 0,
      duplicate: Boolean(duplicateOf),
      data: parsed.success ? parsed.data : null,
      projectId: story?.projectId ?? null,
    };
  });
}

// What the browser sees in the preview (without the internal "data").
export const toPreview = ({ data, projectId, ...rest }) => rest; // eslint-disable-line no-unused-vars

// ---------- Saving ----------

export async function commitImport(input) {
  const candidates = await buildCandidates(input);
  const chosen = input.selected.map((i) => candidates[i]).filter(Boolean);
  const toImport = chosen.filter((c) => c.valid);
  const skippedInvalid = chosen.length - toImport.length;
  if (toImport.length === 0) return { imported: 0, skippedInvalid, codes: [] };

  const codes = await prisma.$transaction(
    async (tx) => {
      // Highest existing TC number for each project, then count upwards ourselves.
      const nextNumber = new Map();
      for (const projectId of new Set(toImport.map((c) => c.projectId))) {
        const existing = await tx.testCase.findMany({ where: { projectId }, select: { code: true } });
        nextNumber.set(projectId, existing.reduce((max, { code }) => Math.max(max, parseInt(code.slice(2), 10) || 0), 0) + 1);
      }

      const created = [];
      for (const c of toImport) {
        const { steps, ...fields } = c.data;
        const number = nextNumber.get(c.projectId);
        nextNumber.set(c.projectId, number + 1);
        const code = `TC${String(number).padStart(3, '0')}`;
        await tx.testCase.create({
          data: {
            ...fields,
            projectId: c.projectId,
            code,
            // Imported test cases always start as "pending review".
            reviewStatus: 'PENDING_REVIEW',
            steps: {
              create: steps.map((s, i) => ({ stepNumber: i + 1, action: s.action, expectedResult: s.expectedResult ?? null })),
            },
          },
        });
        created.push(code);
      }
      return created;
    },
    { timeout: 60000 },
  );

  return { imported: codes.length, skippedInvalid, codes };
}
