import { z } from 'zod';
import { optionalText, idParamSchema } from './common.js';

const statusSchema = z.enum(['ACTIVE', 'ARCHIVED']);

// "AB", "USER", "QA2" are fine. Spaces, lowercase and symbols are not.
const keySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(
    /^[A-Z][A-Z0-9]{1,9}$/,
    'Key must be 2-10 characters: capital letters and numbers, starting with a letter.',
  );

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  key: keySchema,
  description: optionalText(1000),
  status: statusSchema.default('ACTIVE'),
});

// For editing: every field is optional, but at least one must be sent.
export const updateProjectSchema = createProjectSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Send at least one field to update.' });

export { idParamSchema };

export const listProjectsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: statusSchema.optional(),
});
