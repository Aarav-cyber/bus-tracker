const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    
    console.log(`📊 MongoDB Connected: ${conn.connection.host}`);
    
    // Create geospatial indexes for location queries
    await createIndexes();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
};

const createIndexes = async () => {
  try {
    // Create 2dsphere index for Stop locations
    const Stop = require('../models/Stop');
    await Stop.collection.createIndex({ location: '2dsphere' });
    
    // Create 2dsphere index for Tracker current locations
    const Tracker = require('../models/Tracker');
    await Tracker.collection.createIndex({ currentLocation: '2dsphere' });
    
    console.log('📍 Geospatial indexes created successfully');
  } catch (error) {
    console.warn('Warning: Could not create geospatial indexes:', error.message);
  }
};

module.exports = connectDB;