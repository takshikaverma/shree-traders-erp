import { Router } from 'express';
import { listOrders, getOrder, createOrder, updateDraftOrder, confirmOrder, cancelOrder } from '../controllers/orderController.js';
import { allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.get('/', asyncHandler(listOrders));
router.post('/', asyncHandler(createOrder));
router.get('/:id', asyncHandler(getOrder));
router.put('/:id', asyncHandler(updateDraftOrder));
router.post('/:id/confirm', asyncHandler(confirmOrder));
router.post('/:id/cancel', allowRoles('Admin'), asyncHandler(cancelOrder));
export default router;
