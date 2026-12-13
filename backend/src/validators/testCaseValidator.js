import { z } from 'zod';
import { optionalText, idParamSchema } from './common.js';

export const testTypeSchema = z.enum([
  'POSITIVE', 'NEGATIVE', 'BOUNDARY_VALUE', 'VALIDATION', 'FUNCTIONAL',
  'SECURITY', 'PERMISSION_ROLE_BASED', 'ERROR_HANDLING', 'INTEGRATION', 'UI_UX',
]);
export const prioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
export const reviewStatusSchema = z.enum(['PENDING_REVIEW', 'APPROVED', 'NEEDS_MODIFICATION', 'REJECTED']);
export const automationStatusSchema = z.enum(['NOT_AUTOMATED', 'PLANNED', 'AUTOMATED', 'AUTOMATION_FAILED']);
export const suitabilitySchema = z.enum(['SUITABLE', 'PARTIALLY_SUITABLE', 'NOT_SUITABLE']);

// One test step. Its number (1, 2, 3...) comes from its position in the list.
export const stepSchema = z.object({
  action: z.string().trim().min(1, 'Each step needs an action.').max(1000),
  expectedResult: optionalText(1000),
});

export const createTestCaseSchema = z.object({
  storyId: idParamSchema,
  subtaskId: idParamSchema.nullable().optional(),
  scenario: z.string().trim().min(3, 'Scenario must be at least 3 characters.').max(300),
  preconditions: optionalText(2000),
  testData: optionalText(2000),
  expectedResult: z.string().trim().min(3, 'Expected result must be at least 3 characters.').max(2000),
  testType: testTypeSchema.default('FUNCTIONAL'),
  priority: prioritySchema.default('MEDIUM'),
  automationSuitability: suitabilitySchema.default('SUITABLE'),
  automationStatus: automationStatusSchema.default('NOT_AUTOMATED'),
  reviewStatus: reviewStatusSchema.default('PENDING_REVIEW'),
  steps: z.array(stepSchema).min(1, 'Add at least one test step.').max(50),
});

// A test case cannot move to another story. If "steps" is sent, it replaces ALL steps.
export const updateTestCaseSchema = createTestCaseSchema
  .omit({ storyId: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Send at least one field to update.' });

export const listTestCasesQuerySchema = z.object({
  projectId: idParamSchema.optional(),
  storyId: idParamSchema.optional(),
  search: z.string().trim().max(100).optional(),
  testType: testTypeSchema.optional(),
  priority: prioritySchema.optional(),
  reviewStatus: reviewStatusSchema.optional(),
  automationStatus: automationStatusSchema.optional(),
});

const idsSchema = z.array(idParamSchema).min(1, 'Select at least one test case.').max(500);

export const bulkUpdateSchema = z.object({
  ids: idsSchema,
  changes: z
    .object({
      reviewStatus: reviewStatusSchema.optional(),
      automationStatus: automationStatusSchema.optional(),
      priority: prioritySchema.optional(),
    })
    .refine((c) => Object.keys(c).length > 0, { message: 'Choose what to change.' }),
});

export const bulkDeleteSchema = z.object({ ids: idsSchema });
