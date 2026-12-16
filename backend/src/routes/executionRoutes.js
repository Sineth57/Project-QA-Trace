import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import * as c from '../controllers/executionController.js';

// Mounted at /api
const router = Router();

router.get('/test-cases/:id/executions', asyncHandler(c.listExecutions));
router.post('/test-cases/:id/executions', asyncHandler(c.createExecution));
router.delete('/executions/:id', asyncHandler(c.deleteExecution));

export default router;
