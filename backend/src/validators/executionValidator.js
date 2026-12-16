import { z } from 'zod';
import { optionalText } from './common.js';

const ONE_DAY = 24 * 60 * 60 * 1000;

export const createExecutionSchema = z.object({
  result: z.enum(['PASSED', 'FAILED', 'BLOCKED', 'SKIPPED']),
  notes: optionalText(2000),
  // Optional date of the run (YYYY-MM-DD). Defaults to now. Cannot be in the future.
  executedAt: z.coerce
    .date()
    .refine((d) => d.getTime() <= Date.now() + ONE_DAY, { message: 'The date cannot be in the future.' })
    .optional(),
});
