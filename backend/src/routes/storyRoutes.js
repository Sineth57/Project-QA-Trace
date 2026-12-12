import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import * as c from '../controllers/storyController.js';

// Mounted at /api, so these are /api/stories/... and /api/subtasks/...
const router = Router();

router.get('/stories', asyncHandler(c.listStories));
router.post('/stories', asyncHandler(c.createStory));
router.get('/stories/:id', asyncHandler(c.getStory));
router.put('/stories/:id', asyncHandler(c.updateStory));
router.delete('/stories/:id', asyncHandler(c.deleteStory));

router.post('/stories/:storyId/subtasks', asyncHandler(c.createSubtask));
router.put('/subtasks/:id', asyncHandler(c.updateSubtask));
router.delete('/subtasks/:id', asyncHandler(c.deleteSubtask));

export default router;
