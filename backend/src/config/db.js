import mongoose from 'mongoose';

let dbReady = false;

export const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn('MONGO_URI not set. Skipping MongoDB connection.');
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    dbReady = true;
    console.log('MongoDB connected');
  } catch (error) {
    dbReady = false;
    console.error('MongoDB connection error:', error.message);
  }
};

export const isDBReady = () => dbReady;
