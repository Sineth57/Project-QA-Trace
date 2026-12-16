import * as service from '../services/executionService.js';
import { idParamSchema } from '../validators/common.js';
import { createExecutionSchema } from '../validators/executionValidator.js';

export async function listExecutions(req, res) {
  res.json(await service.listExecutions(idParamSchema.parse(req.params.id)));
}

export async function createExecution(req, res) {
  const testCaseId = idParamSchema.parse(req.params.id);
  res.status(201).json(await service.createExecution(testCaseId, createExecutionSchema.parse(req.body)));
}

export async function deleteExecution(req, res) {
  await service.deleteExecution(idParamSchema.parse(req.params.id));
  res.status(204).end();
}
