import * as projectService from '../services/projectService.js';
import {
  createProjectSchema,
  updateProjectSchema,
  idParamSchema,
  listProjectsQuerySchema,
} from '../validators/projectValidator.js';

export async function listProjects(req, res) {
  const query = listProjectsQuerySchema.parse(req.query);
  res.json(await projectService.listProjects(query));
}

export async function getProject(req, res) {
  const id = idParamSchema.parse(req.params.id);
  res.json(await projectService.getProject(id));
}

export async function createProject(req, res) {
  const data = createProjectSchema.parse(req.body);
  res.status(201).json(await projectService.createProject(data));
}

export async function updateProject(req, res) {
  const id = idParamSchema.parse(req.params.id);
  const data = updateProjectSchema.parse(req.body);
  res.json(await projectService.updateProject(id, data));
}

export async function deleteProject(req, res) {
  const id = idParamSchema.parse(req.params.id);
  await projectService.deleteProject(id);
  res.status(204).end();
}
