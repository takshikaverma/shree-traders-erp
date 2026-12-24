import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema({
  invoiceNo: { type: String, required: true, unique: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  orderNo: String,
  seller: { name: String, state: String, gstin: String },
  buyer: { name: String, phone: String, email: String, billingAddress: String, state: String, gstin: String },
  items: { type: Array, default: [] },
  subtotal: Number,
  totalCgst: Number,
  totalSgst: Number,
  totalIgst: Number,
  grandTotal: Number,
  totalInWords: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Invoice', invoiceSchema);
