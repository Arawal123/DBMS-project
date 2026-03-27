import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { publishFinalVerdict } from '../controllers/reviewController.js';

const router = Router();

router.post('/', asyncHandler(publishFinalVerdict));

export default router;
