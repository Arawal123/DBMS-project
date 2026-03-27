import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { createSubmitter, listSubmitters } from '../controllers/submitterController.js';

const router = Router();

router.get('/', asyncHandler(listSubmitters));
router.post('/', asyncHandler(createSubmitter));

export default router;
