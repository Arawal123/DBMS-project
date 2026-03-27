import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { createEvidenceSnippet } from '../controllers/evidenceController.js';

const router = Router();

router.post('/', asyncHandler(createEvidenceSnippet));

export default router;
