import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  unit: { type: String, enum: ['Pcs', 'Kg', 'Box'], required: true },
  sellingPrice: { type: Number, required: true, min: 0 },
  gstRate: { type: Number, enum: [0, 5, 12, 18, 28], required: true },
  stock: { type: Number, required: true, min: 0, default: 0 },
  reorderLevel: { type: Number, required: true, min: 0, default: 0 }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
