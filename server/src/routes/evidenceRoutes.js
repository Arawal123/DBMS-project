import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { createEvidence, listEvidence } from '../controllers/evidenceController.js';

const router = Router();

router.get('/', asyncHandler(listEvidence));
router.post('/', asyncHandler(createEvidence));

export default router;
