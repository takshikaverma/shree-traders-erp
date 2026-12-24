import { Router } from 'express';
import { listInventory, getLedger } from '../controllers/inventoryController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.get('/', asyncHandler(listInventory));
router.get('/:productId/ledger', asyncHandler(getLedger));
export default router;
