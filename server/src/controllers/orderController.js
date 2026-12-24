import Customer from '../models/Customer.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { orderSchema } from '../validators/schemas.js';
import { calculateOrder } from '../services/taxService.js';
import { takeStockForOrder, returnStockForOrder } from '../services/stockService.js';
import { nextDocumentNumber } from '../services/numberService.js';
import { sendSuccess, createError } from '../utils/response.js';

async function buildOrderItems(lines) {
  const productIds = [...new Set(lines.map(line => line.productId))];
  const products = await Product.find({ _id: { $in: productIds } });
  if (products.length !== productIds.length) throw createError('One or more products could not be found', 404);

  const combined = new Map();
  for (const line of lines) {
    const product = products.find(item => String(item._id) === line.productId);
    const current = combined.get(line.productId);
    combined.set(line.productId, {
      product: product._id,
      sku: product.sku,
      productName: product.name,
      unit: product.unit,
      quantity: (current?.quantity || 0) + Number(line.quantity),
      rate: product.sellingPrice,
      gstRate: product.gstRate
    });
  }
  return [...combined.values()];
}

export async function listOrders(req, res) {
  const filter = req.query.status ? { status: req.query.status } : {};
  const orders = await Order.find(filter).populate('customer', 'name state').sort({ createdAt: -1 });
  sendSuccess(res, orders);
}

export async function getOrder(req, res) {
  const order = await Order.findById(req.params.id).populate('customer');
  if (!order) throw createError('Order not found', 404);
  sendSuccess(res, order);
}

export async function createOrder(req, res) {
  const input = orderSchema.parse(req.body);
  const customer = await Customer.findById(input.customerId);
  if (!customer) throw createError('Customer not found', 404);

  const items = await buildOrderItems(input.items);
  const totals = calculateOrder(items, customer.state);
  const orderNo = await nextDocumentNumber('SO');

  const order = await Order.create({
    orderNo,
    customer: customer._id,
    customerSnapshot: customer.toObject(),
    placeOfSupply: customer.state,
    ...totals,
    createdBy: req.user._id
  });

  sendSuccess(res, order, 'Draft order created', 201);
}

export async function updateDraftOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) throw createError('Order not found', 404);
  if (order.status !== 'Draft') throw createError('Only draft orders can be edited', 409);

  const input = orderSchema.parse(req.body);
  const customer = await Customer.findById(input.customerId);
  if (!customer) throw createError('Customer not found', 404);

  const items = await buildOrderItems(input.items);
  const totals = calculateOrder(items, customer.state);

  Object.assign(order, {
    customer: customer._id,
    customerSnapshot: customer.toObject(),
    placeOfSupply: customer.state,
    ...totals
  });
  await order.save();
  sendSuccess(res, order, 'Draft order updated');
}

export async function confirmOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) throw createError('Order not found', 404);
  if (order.status !== 'Draft') throw createError('Only draft orders can be confirmed', 409);

  await takeStockForOrder(order, req.user._id);
  order.status = 'Confirmed';
  order.confirmedAt = new Date();
  await order.save();

  sendSuccess(res, order, 'Order confirmed and stock deducted');
}

export async function cancelOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) throw createError('Order not found', 404);
  if (order.status !== 'Confirmed') throw createError('Only confirmed orders can be cancelled', 409);

  await returnStockForOrder(order, req.user._id);
  order.status = 'Cancelled';
  order.cancelledAt = new Date();
  await order.save();

  sendSuccess(res, order, 'Order cancelled and stock restored');
}
