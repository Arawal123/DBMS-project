import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { castReviewVote } from '../controllers/reviewController.js';

const router = Router();

router.post('/', asyncHandler(castReviewVote));

export default router;
