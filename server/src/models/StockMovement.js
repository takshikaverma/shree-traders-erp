import mongoose from 'mongoose';

const movementSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  type: { type: String, enum: ['Opening', 'Sale', 'Reversal'], required: true },
  quantityIn: { type: Number, default: 0 },
  quantityOut: { type: Number, default: 0 },
  balanceAfter: { type: Number, required: true },
  reference: { type: String, default: '' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

movementSchema.index({ product: 1, createdAt: 1 });
export default mongoose.model('StockMovement', movementSchema);
