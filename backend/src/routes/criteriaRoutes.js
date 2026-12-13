import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import * as c from '../controllers/criteriaController.js';

// Mounted at /api
const router = Router();

router.get('/acceptance-criteria', asyncHandler(c.listCriteria));
router.post('/stories/:storyId/acceptance-criteria', asyncHandler(c.createCriteria));
router.put('/acceptance-criteria/:id', asyncHandler(c.updateCriteria));
router.delete('/acceptance-criteria/:id', asyncHandler(c.deleteCriteria));

export default router;
