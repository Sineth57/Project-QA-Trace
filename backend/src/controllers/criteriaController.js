import * as criteriaService from '../services/criteriaService.js';
import { idParamSchema } from '../validators/common.js';
import {
  createCriteriaSchema,
  updateCriteriaSchema,
  listCriteriaQuerySchema,
} from '../validators/criteriaValidator.js';

export async function listCriteria(req, res) {
  res.json(await criteriaService.listCriteria(listCriteriaQuerySchema.parse(req.query)));
}

export async function createCriteria(req, res) {
  const storyId = idParamSchema.parse(req.params.storyId);
  const data = createCriteriaSchema.parse(req.body);
  res.status(201).json(await criteriaService.createCriteria(storyId, data));
}

export async function updateCriteria(req, res) {
  const id = idParamSchema.parse(req.params.id);
  res.json(await criteriaService.updateCriteria(id, updateCriteriaSchema.parse(req.body)));
}

export async function deleteCriteria(req, res) {
  await criteriaService.deleteCriteria(idParamSchema.parse(req.params.id));
  res.status(204).end();
}
