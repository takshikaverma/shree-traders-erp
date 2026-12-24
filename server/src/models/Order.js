import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  sku: String,
  productName: String,
  unit: String,
  quantity: { type: Number, required: true, min: 0.001 },
  rate: { type: Number, required: true, min: 0 },
  gstRate: { type: Number, required: true },
  taxableValue: Number,
  cgst: Number,
  sgst: Number,
  igst: Number,
  lineTotal: Number
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNo: { type: String, required: true, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  customerSnapshot: {
    name: String, phone: String, email: String, billingAddress: String, state: String, gstin: String
  },
  items: { type: [itemSchema], validate: value => value.length > 0 },
  placeOfSupply: { type: String, required: true },
  subtotal: Number,
  totalCgst: Number,
  totalSgst: Number,
  totalIgst: Number,
  grandTotal: Number,
  status: { type: String, enum: ['Draft', 'Confirmed', 'Invoiced', 'Cancelled'], default: 'Draft' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  confirmedAt: Date,
  cancelledAt: Date,
  invoicedAt: Date
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
