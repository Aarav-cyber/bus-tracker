const mongoose = require('mongoose');

const trackerSchema = new mongoose.Schema({
  routeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: true
  },
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  busNumber: {
    type: String,
    trim: true
  },
  currentLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0] // [longitude, latitude] - default to origin
    },
    lat: {
      type: Number,
      default: 0
    },
    lng: {
      type: Number,
      default: 0
    }
  },
  speed: {
    type: Number,
    default: 0,
    min: 0
  },
  heading: {
    type: Number,
    min: 0,
    max: 360
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastUpdate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'off_duty'],
    default: 'inactive'
  }
}, {
  timestamps: true
});

// Create geospatial index for current location
trackerSchema.index({ currentLocation: '2dsphere' });
trackerSchema.index({ routeId: 1 });
trackerSchema.index({ driverId: 1 });

// Update lastUpdate when currentLocation changes
trackerSchema.pre('save', function(next) {
  if (this.isModified('currentLocation')) {
    this.lastUpdate = new Date();
  }
  next();
});

module.exports = mongoose.model('Tracker', trackerSchema);