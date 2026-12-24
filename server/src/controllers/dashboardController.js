import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { sendSuccess } from '../utils/response.js';

export async function getDashboard(req, res) {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [sales, orderCounts, topProducts, lowStock] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $in: ['Confirmed', 'Invoiced'] }, createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } }
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: { $in: ['Confirmed', 'Invoiced'] } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.productName', quantity: { $sum: '$items.quantity' } } },
      { $sort: { quantity: -1 } },
      { $limit: 5 }
    ]),
    Product.find({ $expr: { $lte: ['$stock', '$reorderLevel'] } })
      .select('sku name stock reorderLevel')
      .sort({ stock: 1 })
  ]);

  sendSuccess(res, {
    monthlySales: sales[0]?.total || 0,
    orderCounts,
    topProducts,
    lowStock
  });
}
