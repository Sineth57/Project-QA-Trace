import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import * as c from '../controllers/testCaseController.js';

// Mounted at /api
const router = Router();

router.get('/test-cases', asyncHandler(c.listTestCases));
router.post('/test-cases', asyncHandler(c.createTestCase));
router.post('/test-cases/bulk-update', asyncHandler(c.bulkUpdate));
router.post('/test-cases/bulk-delete', asyncHandler(c.bulkDelete));
router.get('/test-cases/:id', asyncHandler(c.getTestCase));
router.put('/test-cases/:id', asyncHandler(c.updateTestCase));
router.delete('/test-cases/:id', asyncHandler(c.deleteTestCase));
router.post('/test-cases/:id/duplicate', asyncHandler(c.duplicateTestCase));

export default router;
