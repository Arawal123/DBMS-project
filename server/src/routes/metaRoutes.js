import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { getBootstrapOptions } from '../controllers/metaController.js';

const router = Router();

router.get('/bootstrap', asyncHandler(getBootstrapOptions));

export default router;
