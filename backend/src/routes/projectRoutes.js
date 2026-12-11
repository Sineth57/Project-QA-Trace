import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import * as controller from '../controllers/projectController.js';

const router = Router();

router.get('/', asyncHandler(controller.listProjects));
router.post('/', asyncHandler(controller.createProject));
router.get('/:id', asyncHandler(controller.getProject));
router.put('/:id', asyncHandler(controller.updateProject));
router.delete('/:id', asyncHandler(controller.deleteProject));

export default router;
