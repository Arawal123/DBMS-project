import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { createReviewRound, listReviewRounds } from '../controllers/reviewController.js';

const router = Router();

router.get('/', asyncHandler(listReviewRounds));
router.post('/', asyncHandler(createReviewRound));

export default router;
