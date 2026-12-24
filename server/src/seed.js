import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase } from './config/db.js';
import User from './models/User.js';
import Customer from './models/Customer.js';
import Product from './models/Product.js';
import StockMovement from './models/StockMovement.js';

const customers = [
  ['Aarav Retail', '9876543210', 'aarav@example.com', 'Indore, Madhya Pradesh', 'Madhya Pradesh', '23ABCDE1234F1Z5'],
  ['Bharat Stores', '9876543211', 'bharat@example.com', 'Bhopal, Madhya Pradesh', 'Madhya Pradesh', '23BCDEF2345G1Z6'],
  ['City Mart', '9876543212', 'city@example.com', 'Jaipur, Rajasthan', 'Rajasthan', '08CDEFG3456H1Z7'],
  ['Daily Needs', '9876543213', 'daily@example.com', 'Nagpur, Maharashtra', 'Maharashtra', '27DEFGH4567J1Z8'],
  ['Evergreen Traders', '9876543214', 'evergreen@example.com', 'Ujjain, Madhya Pradesh', 'Madhya Pradesh', '23EFGHI5678K1Z9']
];

const products = [
  ['ST-001', 'Basmati Rice 5kg', 'Pcs', 420, 5, 80, 15],
  ['ST-002', 'Wheat Flour 10kg', 'Pcs', 360, 5, 60, 10],
  ['ST-003', 'Sugar 1kg', 'Kg', 48, 5, 200, 30],
  ['ST-004', 'Cooking Oil 1L', 'Pcs', 135, 5, 120, 20],
  ['ST-005', 'Toor Dal 1kg', 'Kg', 155, 5, 90, 15],
  ['ST-006', 'Tea Pack 500g', 'Pcs', 210, 5, 50, 10],
  ['ST-007', 'Soap Box', 'Box', 300, 18, 40, 8],
  ['ST-008', 'Detergent 2kg', 'Pcs', 190, 18, 70, 12],
  ['ST-009', 'Biscuits Carton', 'Box', 240, 18, 35, 7],
  ['ST-010', 'Spice Mix 200g', 'Pcs', 65, 5, 100, 20]
];

async function seed() {
  await connectDatabase();

  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const salesPassword = await bcrypt.hash('Sales@123', 10);

  await User.updateOne(
    { email: 'admin@shreetraders.com' },
    { $set: { name: 'Shree Traders Admin', passwordHash: adminPassword, role: 'Admin' } },
    { upsert: true }
  );
  await User.updateOne(
    { email: 'sales@shreetraders.com' },
    { $set: { name: 'Sales Staff', passwordHash: salesPassword, role: 'Sales User' } },
    { upsert: true }
  );

  const admin = await User.findOne({ email: 'admin@shreetraders.com' });

  for (const row of customers) {
    await Customer.updateOne(
      { phone: row[1] },
      { $setOnInsert: {
        name: row[0], phone: row[1], email: row[2],
        billingAddress: row[3], state: row[4], gstin: row[5]
      } },
      { upsert: true }
    );
  }

  for (const row of products) {
    let product = await Product.findOne({ sku: row[0] });
    if (!product) {
      product = await Product.create({
        sku: row[0], name: row[1], unit: row[2], sellingPrice: row[3],
        gstRate: row[4], stock: row[5], reorderLevel: row[6]
      });
      if (product.stock > 0) {
        await StockMovement.create({
          product: product._id, type: 'Opening', quantityIn: product.stock,
          balanceAfter: product.stock, reference: 'SEED-OPENING', user: admin._id
        });
      }
    }
  }

  console.log('Seed completed. Demo users and sample records are ready.');
  await mongoose.disconnect();
}

seed().catch(async error => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
