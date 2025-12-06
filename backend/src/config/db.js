import mongoose from 'mongoose';

let retryCount = 0;
const MAX_RETRIES = 5;
const RETRY_DELAY = 5000; // 5 seconds

const connectDB = async () => {
  try {
    // Set mongoose options
    mongoose.set('strictQuery', false);
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // Increased from 5000
      socketTimeoutMS: 45000,
      family: 4, // Force IPv4
    });
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    retryCount = 0; // Reset retry count on successful connection

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected. Attempting to reconnect...');
      if (retryCount < MAX_RETRIES) {
        retryCount++;
        setTimeout(() => connectDB(), RETRY_DELAY);
      }
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
      retryCount = 0;
    });

  } catch (error) {
    console.error(`❌ MongoDB connection failed (Attempt ${retryCount + 1}/${MAX_RETRIES}): ${error.message}`);
    
    if (retryCount < MAX_RETRIES) {
      retryCount++;
      console.log(`⏳ Retrying in ${RETRY_DELAY/1000} seconds...`);
      setTimeout(() => connectDB(), RETRY_DELAY);
    } else {
      console.log('⚠️ Max retry attempts reached. Server will continue without database connection');
      console.log('💡 Please check your internet connection and MongoDB Atlas configuration');
    }
  }
};

export default connectDB;
