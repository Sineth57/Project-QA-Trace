import * as storyService from '../services/storyService.js';
import * as subtaskService from '../services/subtaskService.js';
import { idParamSchema } from '../validators/common.js';
import {
  createStorySchema,
  updateStorySchema,
  listStoriesQuerySchema,
  createSubtaskSchema,
  updateSubtaskSchema,
} from '../validators/storyValidator.js';

export async function listStories(req, res) {
  res.json(await storyService.listStories(listStoriesQuerySchema.parse(req.query)));
}

export async function getStory(req, res) {
  res.json(await storyService.getStory(idParamSchema.parse(req.params.id)));
}

export async function createStory(req, res) {
  res.status(201).json(await storyService.createStory(createStorySchema.parse(req.body)));
}

export async function updateStory(req, res) {
  const id = idParamSchema.parse(req.params.id);
  res.json(await storyService.updateStory(id, updateStorySchema.parse(req.body)));
}

export async function deleteStory(req, res) {
  await storyService.deleteStory(idParamSchema.parse(req.params.id));
  res.status(204).end();
}

export async function createSubtask(req, res) {
  const storyId = idParamSchema.parse(req.params.storyId);
  const data = createSubtaskSchema.parse(req.body);
  res.status(201).json(await subtaskService.createSubtask(storyId, data));
}

export async function updateSubtask(req, res) {
  const id = idParamSchema.parse(req.params.id);
  res.json(await subtaskService.updateSubtask(id, updateSubtaskSchema.parse(req.body)));
}

export async function deleteSubtask(req, res) {
  await subtaskService.deleteSubtask(idParamSchema.parse(req.params.id));
  res.status(204).end();
}
