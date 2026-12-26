import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connects to MONGODB_URI. For local testing without any setup, an embedded
 * MongoDB is started instead (data is kept in backend/.localdb).
 */
export async function connectDB() {
  let uri = env.mongoUri;

  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.resolve('.localdb');
    fs.mkdirSync(dbPath, { recursive: true });
    console.log('No MONGODB_URI, starting local test database (first run downloads MongoDB, please wait)...');
    const server = await MongoMemoryServer.create({
      instance: { dbPath, storageEngine: 'wiredTiger' },
    });
    uri = server.getUri('social');
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected');
}
