import { Router } from 'express';
import { listCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer } from '../controllers/customerController.js';
import { allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.get('/', asyncHandler(listCustomers));
router.post('/', asyncHandler(createCustomer));
router.get('/:id', asyncHandler(getCustomer));
router.put('/:id', asyncHandler(updateCustomer));
router.delete('/:id', allowRoles('Admin'), asyncHandler(deleteCustomer));
export default router;
