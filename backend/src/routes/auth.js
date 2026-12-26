import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

const router = Router();

// Slows down password guessing
router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: { message: 'Too many attempts, try later' } }));

function session(user) {
  const payload = { id: String(user._id), username: user.username };
  return {
    token: jwt.sign(payload, env.jwtSecret, { expiresIn: '7d' }),
    user: { ...payload, email: user.email },
  };
}

// Only accept strings, which also blocks query-injection objects like { "$ne": null }
const str = (value) => (typeof value === 'string' ? value.trim() : '');

router.post('/signup', async (req, res) => {
  const username = str(req.body?.username).toLowerCase();
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[a-z0-9_]{3,20}$/.test(username)) throw httpError(400, 'Username: 3-20 letters, numbers or _');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw httpError(400, 'Enter a valid email');
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');

  try {
    const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json(session(user));
  } catch (err) {
    // 11000 = unique index violation
    if (err.code === 11000) {
      throw httpError(409, err.keyPattern?.email ? 'Email already registered' : 'Username already taken');
    }
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw httpError(401, 'Wrong email or password');
  }
  res.json(session(user));
});

export default router;
