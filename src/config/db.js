const mongoose = require('mongoose');
const { logger } = require('./logger');

const connectDB = async () => {
  try {
    const connUri = process.env.MONGO_URI || 'mongodb://localhost:27017/cafeflow';
    logger.info('Connecting to MongoDB...');
    
    await mongoose.connect(connUri);
    
    logger.info(`MongoDB Connected successfully.`);
  } catch (error) {
    logger.error('Database connection error: %s', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
