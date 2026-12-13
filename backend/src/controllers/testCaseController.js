import * as service from '../services/testCaseService.js';
import { idParamSchema } from '../validators/common.js';
import {
  createTestCaseSchema,
  updateTestCaseSchema,
  listTestCasesQuerySchema,
  bulkUpdateSchema,
  bulkDeleteSchema,
} from '../validators/testCaseValidator.js';

export async function listTestCases(req, res) {
  res.json(await service.listTestCases(listTestCasesQuerySchema.parse(req.query)));
}

export async function getTestCase(req, res) {
  res.json(await service.getTestCase(idParamSchema.parse(req.params.id)));
}

export async function createTestCase(req, res) {
  res.status(201).json(await service.createTestCase(createTestCaseSchema.parse(req.body)));
}

export async function updateTestCase(req, res) {
  const id = idParamSchema.parse(req.params.id);
  res.json(await service.updateTestCase(id, updateTestCaseSchema.parse(req.body)));
}

export async function deleteTestCase(req, res) {
  await service.deleteTestCase(idParamSchema.parse(req.params.id));
  res.status(204).end();
}

export async function duplicateTestCase(req, res) {
  res.status(201).json(await service.duplicateTestCase(idParamSchema.parse(req.params.id)));
}

export async function bulkUpdate(req, res) {
  const { ids, changes } = bulkUpdateSchema.parse(req.body);
  res.json(await service.bulkUpdate(ids, changes));
}

export async function bulkDelete(req, res) {
  const { ids } = bulkDeleteSchema.parse(req.body);
  res.json(await service.bulkDelete(ids));
}
