import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { searchClaims } from '../controllers/claimController.js';

const router = Router();

router.get('/claims', asyncHandler(searchClaims));

export default router;
