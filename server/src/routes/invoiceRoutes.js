import { Router } from 'express';
import { createOrGetInvoice, listInvoices, getInvoice } from '../controllers/invoiceController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.get('/', asyncHandler(listInvoices));
router.post('/from-order/:orderId', asyncHandler(createOrGetInvoice));
router.get('/:id', asyncHandler(getInvoice));
export default router;
