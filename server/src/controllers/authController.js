import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { loginSchema } from '../validators/schemas.js';
import { sendSuccess, createError } from '../utils/response.js';

export async function login(req, res) {
  const input = loginSchema.parse(req.body);
  const user = await User.findOne({ email: input.email.toLowerCase() });

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw createError('Email or password is incorrect', 401);
  }

  const token = jwt.sign(
    { sub: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

  sendSuccess(res, {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  }, 'Login successful');
}

export function currentUser(req, res) {
  sendSuccess(res, {
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role
  });
}
