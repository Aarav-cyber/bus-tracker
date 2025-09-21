const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  lat: {
    type: Number,
    required: true
  },
  lng: {
    type: Number,
    required: true
  },
  order: {
    type: Number,
    required: true
  }
});

const routeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  stops: [stopSchema],
  isActive: {
    type: Boolean,
    default: true
  },
  fare: {
    type: Number,
    min: 0
  },
  estimatedDuration: {
    type: Number, // in minutes
    min: 0
  }
}, {
  timestamps: true
});

// Create geospatial index for stops
routeSchema.index({ 'stops.lat': 1, 'stops.lng': 1 });

module.exports = mongoose.model('Route', routeSchema);