import { httpError } from '../lib/httpError.js';
import { parseSpreadsheet } from '../services/spreadsheetParser.js';
import { buildCandidates, toPreview, commitImport } from '../services/testCaseImportService.js';
import { buildTemplate } from '../services/importTemplateService.js';
import { previewSchema, commitSchema } from '../validators/importValidator.js';

export async function parseFile(req, res) {
  if (!req.file) throw httpError(400, 'Choose a file to upload.');
  const parsed = await parseSpreadsheet(req.file.buffer, req.file.originalname);
  res.json({ fileName: req.file.originalname, ...parsed });
}

export async function preview(req, res) {
  const { storyId, mapping, rows } = previewSchema.parse(req.body);
  const candidates = await buildCandidates({ rows, mapping, storyId });
  res.json({ candidates: candidates.map(toPreview) });
}

export async function commit(req, res) {
  const input = commitSchema.parse(req.body);
  res.json(await commitImport(input));
}

export async function template(req, res) {
  const buffer = await buildTemplate();
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="QA_TRACE_test_case_import_template.xlsx"');
  res.send(buffer);
}
