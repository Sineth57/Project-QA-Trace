import { z } from 'zod';
import { idParamSchema } from './common.js';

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
