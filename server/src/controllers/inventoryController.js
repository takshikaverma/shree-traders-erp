import Product from '../models/Product.js';
import StockMovement from '../models/StockMovement.js';
import { sendSuccess, createError } from '../utils/response.js';

export async function listInventory(req, res) {
  const products = await Product.find().sort({ name: 1 }).select('sku name unit stock reorderLevel');
  sendSuccess(res, products);
}

export async function getLedger(req, res) {
  const product = await Product.findById(req.params.productId);
  if (!product) throw createError('Product not found', 404);

  const movements = await StockMovement.find({ product: product._id })
    .populate('user', 'name')
    .sort({ createdAt: 1, _id: 1 });

  let balance = 0;
  const rows = movements.map(row => {
    balance += (row.quantityIn || 0) - (row.quantityOut || 0);
    return { ...row.toObject(), runningBalance: balance };
  });

  sendSuccess(res, { product, movements: rows });
}
