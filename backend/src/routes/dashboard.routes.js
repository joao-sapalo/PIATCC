import { Router } from 'express';
import { getStats, getRecentActivity, getUsersChart } from '../controllers/dashboard.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/stats', authorize('admin'), getStats);
router.get('/recent-activity', authorize('admin'), getRecentActivity);
router.get('/users-chart', authorize('admin'), getUsersChart);

export default router;
