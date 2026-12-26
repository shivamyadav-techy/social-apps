import 'dotenv/config';

const isProduction = process.env.NODE_ENV === 'production';

// Fail fast instead of running a deployed server with missing secrets
if (isProduction && (!process.env.JWT_SECRET || !process.env.MONGODB_URI)) {
  throw new Error('JWT_SECRET and MONGODB_URI must be set in production');
}

export const env = {
  isProduction,
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET || 'local-dev-secret',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim().replace(/\/$/, '')),
};
