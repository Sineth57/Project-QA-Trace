import * as coverage from '../services/coverageService.js';
import { idParamSchema } from '../validators/common.js';
import {
  summaryQuerySchema, matrixQuerySchema, mappingSchema, scenarioQuerySchema, scenarioCategoriesSchema, overrideSchema,
} from '../validators/coverageValidator.js';

export async function getSummary(req, res) {
  res.json(await coverage.getSummary(summaryQuerySchema.parse(req.query)));
}

export async function getMatrix(req, res) {
  res.json(await coverage.getMatrix(matrixQuerySchema.parse(req.query).storyId));
}

export async function link(req, res) {
  res.status(201).json(await coverage.linkTestCase(mappingSchema.parse(req.body)));
}

export async function unlink(req, res) {
  await coverage.unlinkTestCase(mappingSchema.parse(req.query));
  res.status(204).end();
}

export async function getTestCaseLinks(req, res) {
  res.json(await coverage.getTestCaseLinks(idParamSchema.parse(req.params.id)));
}

export async function getScenarios(req, res) {
  res.json(await coverage.getScenarioCoverage(scenarioQuerySchema.parse(req.query)));
}

export async function setScenarioCategories(req, res) {
  const id = idParamSchema.parse(req.params.id);
  res.json(await coverage.setScenarioCategories(id, scenarioCategoriesSchema.parse(req.body).testTypes));
}

export async function setOverride(req, res) {
  const id = idParamSchema.parse(req.params.id);
  res.json(await coverage.setCoverageOverride(id, overrideSchema.parse(req.body)));
}

export async function getOverrideHistory(req, res) {
  res.json(await coverage.getOverrideHistory(idParamSchema.parse(req.params.id)));
}
