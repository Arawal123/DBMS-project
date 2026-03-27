import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  addClaimTags,
  createClaim,
  getClaimById,
  listClaims,
} from '../controllers/claimController.js';

const router = Router();

router.get('/', asyncHandler(listClaims));
router.get('/:id', asyncHandler(getClaimById));
router.post('/', asyncHandler(createClaim));
router.post('/:id/tags', asyncHandler(addClaimTags));

export default router;
