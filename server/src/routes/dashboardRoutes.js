import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { getDashboardOverview } from '../controllers/dashboardController.js';

const router = Router();

router.get('/', asyncHandler(getDashboardOverview));

export default router;
