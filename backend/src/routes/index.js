import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import projectRoutes from './projectRoutes.js';
import storyRoutes from './storyRoutes.js';
import criteriaRoutes from './criteriaRoutes.js';
import testCaseRoutes from './testCaseRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/projects', projectRoutes);
router.use('/', storyRoutes);
router.use('/', criteriaRoutes);
router.use('/', testCaseRoutes);

export default router;
