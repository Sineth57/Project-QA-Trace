import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import * as c from '../controllers/coverageController.js';

// Mounted at /api
const router = Router();

router.get('/coverage/summary', asyncHandler(c.getSummary));
router.get('/coverage/matrix', asyncHandler(c.getMatrix));
router.get('/coverage/test-cases/:id/links', asyncHandler(c.getTestCaseLinks));
router.get('/coverage/scenarios', asyncHandler(c.getScenarios));
router.put('/acceptance-criteria/:id/scenario-categories', asyncHandler(c.setScenarioCategories));
router.post('/mappings', asyncHandler(c.link));
router.delete('/mappings', asyncHandler(c.unlink));

export default router;
