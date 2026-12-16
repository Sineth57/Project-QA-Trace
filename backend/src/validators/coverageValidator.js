import { z } from 'zod';
import { idParamSchema } from './common.js';
import { testTypeSchema } from './testCaseValidator.js';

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
