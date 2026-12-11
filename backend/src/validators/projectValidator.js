import { z } from 'zod';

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

// Empty text from a form becomes null in the database.
const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional();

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

export const idParamSchema = z.coerce.number({ invalid_type_error: 'Id must be a number.' }).int().positive('Id must be a positive number.');

export const listProjectsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: statusSchema.optional(),
});
