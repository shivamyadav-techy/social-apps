import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

// Protects a route: expects "Authorization: Bearer <token>"
export function requireAuth(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return next(httpError(401, 'Please log in'));

  try {
    const { id, username } = jwt.verify(token, env.jwtSecret);
    req.user = { id, username };
    next();
  } catch {
    next(httpError(401, 'Session expired, please log in again'));
  }
}
