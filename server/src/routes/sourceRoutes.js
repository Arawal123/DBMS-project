import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { createSource, listSources } from '../controllers/evidenceController.js';

const router = Router();

router.get('/', asyncHandler(listSources));
router.post('/', asyncHandler(createSource));

export default router;
