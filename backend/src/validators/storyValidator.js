import { z } from 'zod';
import { optionalText, idParamSchema, workItemStatusSchema, jiraKeySchema } from './common.js';

export const createStorySchema = z.object({
  projectId: idParamSchema,
  jiraKey: jiraKeySchema,
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(200),
  description: optionalText(5000),
  userStory: optionalText(2000),
  scope: optionalText(2000),
  status: workItemStatusSchema.default('TO_DO'),
});

// A story cannot be moved to another project, so projectId is not allowed here.
export const updateStorySchema = createStorySchema
  .omit({ projectId: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Send at least one field to update.' });

export const listStoriesQuerySchema = z.object({
  projectId: idParamSchema.optional(),
  search: z.string().trim().max(100).optional(),
  status: workItemStatusSchema.optional(),
});

export const createSubtaskSchema = z.object({
  jiraKey: jiraKeySchema,
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(200),
  description: optionalText(5000),
  status: workItemStatusSchema.default('TO_DO'),
});

export const updateSubtaskSchema = createSubtaskSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Send at least one field to update.' });
