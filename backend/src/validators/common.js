import { z } from 'zod';

// Empty text from a form becomes null in the database.
export const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional();

export const idParamSchema = z.coerce
  .number({ invalid_type_error: 'Id must be a number.' })
  .int()
  .positive('Id must be a positive number.');

export const workItemStatusSchema = z.enum(['TO_DO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']);

// Jira keys look like USER-101: capital letters/numbers, a dash, then digits.
export const jiraKeySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z][A-Z0-9]*-\d+$/, 'Jira key must look like USER-101.');
