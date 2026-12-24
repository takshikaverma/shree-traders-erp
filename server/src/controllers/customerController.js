import Customer from '../models/Customer.js';
import { customerSchema } from '../validators/schemas.js';
import { sendSuccess, createError } from '../utils/response.js';

export async function listCustomers(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const search = String(req.query.search || '').trim();
  const filter = search ? {
    $or: [
      { name: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } }
    ]
  } : {};

  const [items, total] = await Promise.all([
    Customer.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Customer.countDocuments(filter)
  ]);

  sendSuccess(res, { items, total, page, limit, pages: Math.ceil(total / limit) });
}

export async function getCustomer(req, res) {
  const customer = await Customer.findById(req.params.id);
  if (!customer) throw createError('Customer not found', 404);
  sendSuccess(res, customer);
}

export async function createCustomer(req, res) {
  const input = customerSchema.parse(req.body);
  const customer = await Customer.create(input);
  sendSuccess(res, customer, 'Customer created', 201);
}

export async function updateCustomer(req, res) {
  const input = customerSchema.partial().parse(req.body);
  const customer = await Customer.findByIdAndUpdate(req.params.id, input, {
    new: true, runValidators: true
  });
  if (!customer) throw createError('Customer not found', 404);
  sendSuccess(res, customer, 'Customer updated');
}

export async function deleteCustomer(req, res) {
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer) throw createError('Customer not found', 404);
  sendSuccess(res, { id: customer._id }, 'Customer deleted');
}
