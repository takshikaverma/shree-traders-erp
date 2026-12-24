import Order from '../models/Order.js';
import Invoice from '../models/Invoice.js';
import { nextDocumentNumber } from '../services/numberService.js';
import { amountInWords } from '../services/amountWordsService.js';
import { sendSuccess, createError } from '../utils/response.js';

export async function createOrGetInvoice(req, res) {
  const order = await Order.findById(req.params.orderId);
  if (!order) throw createError('Order not found', 404);
  if (!['Confirmed', 'Invoiced'].includes(order.status)) {
    throw createError('Only a confirmed order can be invoiced', 409);
  }

  let invoice = await Invoice.findOne({ order: order._id });
  if (!invoice) {
    const invoiceNo = await nextDocumentNumber('INV');
    invoice = await Invoice.create({
      invoiceNo,
      order: order._id,
      orderNo: order.orderNo,
      seller: {
        name: process.env.SELLER_NAME || 'Shree Traders',
        state: process.env.SELLER_STATE || 'Madhya Pradesh',
        gstin: process.env.SELLER_GSTIN || ''
      },
      buyer: order.customerSnapshot,
      items: order.items,
      subtotal: order.subtotal,
      totalCgst: order.totalCgst,
      totalSgst: order.totalSgst,
      totalIgst: order.totalIgst,
      grandTotal: order.grandTotal,
      totalInWords: amountInWords(order.grandTotal)
    });

    order.status = 'Invoiced';
    order.invoicedAt = new Date();
    await order.save();
  }

  sendSuccess(res, invoice, 'Invoice ready', 201);
}

export async function listInvoices(req, res) {
  const invoices = await Invoice.find().sort({ createdAt: -1 });
  sendSuccess(res, invoices);
}

export async function getInvoice(req, res) {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) throw createError('Invoice not found', 404);
  sendSuccess(res, invoice);
}
