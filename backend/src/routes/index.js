import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import projectRoutes from './projectRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/projects', projectRoutes);

export default router;
