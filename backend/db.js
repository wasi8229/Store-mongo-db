import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.warn('[MongoDB] MONGODB_URI is not set in your .env file.');
}

export async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(MONGODB_URI, {
    dbName: process.env.DB_NAME || 'verdant_aura',
  });
  console.log('[MongoDB] Connected');
}

export default mongoose;
