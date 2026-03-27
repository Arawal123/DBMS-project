import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { executeSql } from '../controllers/sqlController.js';

const router = Router();

router.post('/execute', asyncHandler(executeSql));

export default router;
