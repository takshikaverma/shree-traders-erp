import Product from '../models/Product.js';
import StockMovement from '../models/StockMovement.js';
import { createError } from '../utils/response.js';

export async function addOpeningMovement(product, userId, reference = 'OPENING') {
  if (product.stock <= 0) return;
  await StockMovement.create({
    product: product._id,
    type: 'Opening',
    quantityIn: product.stock,
    balanceAfter: product.stock,
    reference,
    user: userId
  });
}

export async function takeStockForOrder(order, userId) {
  const completed = [];

  for (const item of order.items) {
    const product = await Product.findOneAndUpdate(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!product) {
      for (const previous of completed) {
        await Product.findByIdAndUpdate(previous.product, {
          $inc: { stock: previous.quantity }
        });
      }
      const name = item.productName || 'Selected product';
      throw createError(`Not enough stock for ${name}. Requested ${item.quantity}. No stock was deducted for this order.`, 409);
    }

    completed.push({
      product: product._id,
      quantity: item.quantity,
      balanceAfter: product.stock,
      productName: item.productName
    });
  }

  for (const item of completed) {
    await StockMovement.create({
      product: item.product,
      type: 'Sale',
      quantityOut: item.quantity,
      balanceAfter: item.balanceAfter,
      reference: order.orderNo,
      user: userId
    });
  }
}

export async function returnStockForOrder(order, userId) {
  for (const item of order.items) {
    const product = await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: item.quantity } },
      { new: true }
    );

    if (!product) continue;

    await StockMovement.create({
      product: product._id,
      type: 'Reversal',
      quantityIn: item.quantity,
      balanceAfter: product.stock,
      reference: order.orderNo,
      user: userId
    });
  }
}
