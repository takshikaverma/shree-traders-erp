import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const customerSchema = z.object({
  name: z.string().trim().min(2, 'Customer name is required'),
  phone: z.string().trim().min(8, 'Enter a valid phone number'),
  email: z.string().email().or(z.literal('')).optional(),
  billingAddress: z.string().trim().min(3, 'Billing address is required'),
  state: z.string().trim().min(2, 'State is required'),
  gstin: z.string().trim().toUpperCase()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, 'GSTIN must have a valid 15-character format')
});

export const productSchema = z.object({
  sku: z.string().trim().min(1),
  name: z.string().trim().min(2),
  unit: z.enum(['Pcs', 'Kg', 'Box']),
  sellingPrice: z.coerce.number().min(0),
  gstRate: z.coerce.number().refine(value => [0, 5, 12, 18, 28].includes(value), 'Choose a valid GST rate'),
  reorderLevel: z.coerce.number().min(0),
  openingStock: z.coerce.number().min(0).optional()
});

export const orderSchema = z.object({
  customerId: z.string().min(1),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.coerce.number().positive()
  })).min(1, 'Add at least one item to the order')
});
