import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import projectRoutes from './projectRoutes.js';
import storyRoutes from './storyRoutes.js';
import criteriaRoutes from './criteriaRoutes.js';
import testCaseRoutes from './testCaseRoutes.js';
import testCaseImportRoutes from './testCaseImportRoutes.js';
import coverageRoutes from './coverageRoutes.js';
import executionRoutes from './executionRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/projects', projectRoutes);
router.use('/', storyRoutes);
router.use('/', criteriaRoutes);
router.use('/', testCaseRoutes);
router.use('/', testCaseImportRoutes);
router.use('/', coverageRoutes);
router.use('/', executionRoutes);

export default router;
