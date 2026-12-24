import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, trim: true, default: '' },
  billingAddress: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  gstin: {
    type: String, required: true, uppercase: true, trim: true,
    validate: {
      validator: value => /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value),
      message: 'Enter a valid 15-character GSTIN format'
    }
  }
}, { timestamps: true });

export default mongoose.model('Customer', customerSchema);
