import { z } from 'zod';
import { idParamSchema } from './common.js';

// The fields a spreadsheet column can be mapped to.
export const IMPORT_FIELDS = [
  'externalId',
  'story',
  'subtask',
  'scenario',
  'preconditions',
  'testData',
  'steps', // all steps in ONE cell
  'stepAction', // ONE step per row
  'stepExpected',
  'expectedResult',
  'testType',
  'priority',
  'automationSuitability',
  'automationStatus',
];

// mapping = { scenario: 3, steps: 6, ... }  (value = column number, starting at 0, or null)
const mappingSchema = z
  .record(z.enum(IMPORT_FIELDS), z.number().int().min(0).max(99).nullable())
  .refine((m) => m.scenario != null, { message: 'Choose the column that holds the test scenario.' })
  .refine((m) => m.steps != null || m.stepAction != null, {
    message: 'Choose the column that holds the test steps.',
  });

const rowsSchema = z
  .array(
    z.object({
      rowNumber: z.number().int().positive(),
      cells: z.array(z.string().max(5000)).max(100),
    }),
  )
  .min(1, 'The file has no data rows.')
  .max(1000, 'A file can have at most 1000 rows.');

export const previewSchema = z.object({
  storyId: idParamSchema.nullable().optional(),
  mapping: mappingSchema,
  rows: rowsSchema,
});

export const commitSchema = previewSchema.extend({
  selected: z.array(z.number().int().min(0)).min(1, 'Select at least one test case to import.'),
});
