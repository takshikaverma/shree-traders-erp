import Product from '../models/Product.js';
import StockMovement from '../models/StockMovement.js';
import { productSchema } from '../validators/schemas.js';
import { addOpeningMovement } from '../services/stockService.js';
import { sendSuccess, createError } from '../utils/response.js';

export async function listProducts(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const search = String(req.query.search || '').trim();
  const filter = search ? {
    $or: [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } }
    ]
  } : {};

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter)
  ]);

  sendSuccess(res, { items, total, page, limit, pages: Math.ceil(total / limit) });
}

export async function createProduct(req, res) {
  const input = productSchema.parse(req.body);
  const product = await Product.create({
    sku: input.sku,
    name: input.name,
    unit: input.unit,
    sellingPrice: input.sellingPrice,
    gstRate: input.gstRate,
    stock: input.openingStock || 0,
    reorderLevel: input.reorderLevel
  });

  await addOpeningMovement(product, req.user._id);
  sendSuccess(res, product, 'Product created', 201);
}

export async function updateProduct(req, res) {
  // Stock is deliberately not part of this update.
  const input = productSchema.omit({ openingStock: true }).partial().parse(req.body);
  const product = await Product.findByIdAndUpdate(req.params.id, input, {
    new: true, runValidators: true
  });
  if (!product) throw createError('Product not found', 404);
  sendSuccess(res, product, 'Product updated');
}

export async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw createError('Product not found', 404);
  sendSuccess(res, { id: product._id }, 'Product deleted');
}

export async function productLedger(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw createError('Product not found', 404);

  const movements = await StockMovement.find({ product: product._id })
    .populate('user', 'name')
    .sort({ createdAt: 1, _id: 1 });

  let balance = 0;
  const ledger = movements.map(movement => {
    balance += Number(movement.quantityIn || 0) - Number(movement.quantityOut || 0);
    return {
      ...movement.toObject(),
      runningBalance: balance
    };
  });

  sendSuccess(res, { product, ledger });
}
