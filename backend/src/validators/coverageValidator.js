import { z } from 'zod';
import { idParamSchema } from './common.js';
import { testTypeSchema } from './testCaseValidator.js';
import { optionalText } from './common.js';

export const summaryQuerySchema = z.object({
  projectId: idParamSchema.optional(),
});

export const matrixQuerySchema = z.object({
  storyId: idParamSchema,
});

// Used for the request body (link) and the query string (unlink).
export const mappingSchema = z.object({
  acceptanceCriteriaId: idParamSchema,
  testCaseId: idParamSchema,
});

export const scenarioQuerySchema = z.object({
  projectId: idParamSchema.optional(),
  storyId: idParamSchema.optional(),
});

// The full list of categories that apply to one criterion (replaces the old list).
export const scenarioCategoriesSchema = z.object({
  testTypes: z.array(testTypeSchema).max(10),
});

// status = the status QA chooses, or null to remove the override.
// A reason is required when setting an override.
export const overrideSchema = z
  .object({
    status: z.enum(['COVERED', 'PARTIALLY_COVERED', 'NOT_COVERED', 'NEEDS_CLARIFICATION', 'NOT_REVIEWED']).nullable(),
    reason: optionalText(1000),
  })
  .superRefine((data, ctx) => {
    if (data.status !== null && (!data.reason || data.reason.length < 5)) {
      ctx.addIssue({ code: 'custom', path: ['reason'], message: 'Explain why you are overriding the status (at least 5 characters).' });
    }
  });
