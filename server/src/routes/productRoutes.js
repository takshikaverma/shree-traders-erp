import { Router } from 'express';
import { listProducts, createProduct, updateProduct, deleteProduct, productLedger } from '../controllers/productController.js';
import { allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.get('/', asyncHandler(listProducts));
router.post('/', asyncHandler(createProduct));
router.get('/:id/ledger', asyncHandler(productLedger));
router.put('/:id', asyncHandler(updateProduct));
router.delete('/:id', allowRoles('Admin'), asyncHandler(deleteProduct));
export default router;
