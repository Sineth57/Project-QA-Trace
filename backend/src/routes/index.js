import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import projectRoutes from './projectRoutes.js';
import storyRoutes from './storyRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/projects', projectRoutes);
router.use('/', storyRoutes);

export default router;
