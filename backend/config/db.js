import mongoose from 'mongoose';

let connectionPromise;

export function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!connectionPromise) {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing');
    connectionPromise = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 5,
    }).finally(() => {
      connectionPromise = undefined;
    });
  }
  return connectionPromise;
}
