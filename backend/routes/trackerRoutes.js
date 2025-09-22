const express = require('express');
const Tracker = require('../models/Tracker');
const { getIO } = require('../socket');
const { auth, driverAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/trackers/:routeId
// @desc    Get all active trackers for a route
// @access  Public
router.get('/:routeId', async (req, res) => {
  try {
    const trackers = await Tracker.find({
      routeId: req.params.routeId,
      isActive: true
    })
      .populate('routeId', 'name')
      .populate('driverId', 'name')
      .select('-__v')
      .sort({ createdAt: -1 });

    res.json(trackers);
  } catch (error) {
    console.error('Get trackers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/trackers/driver/me
// @desc    Get current driver's active tracker
// @access  Private (Driver)
router.get('/driver/me', auth, driverAuth, async (req, res) => {
  try {
    const tracker = await Tracker.findOne({
      driverId: req.user._id,
      isActive: true
    })
      .populate('routeId', 'name stops')
      .select('-__v');

    res.json(tracker);
  } catch (error) {
    console.error('Get driver tracker error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/trackers
// @desc    Create new tracker for driver
// @access  Private (Driver)
router.post('/', auth, driverAuth, async (req, res) => {
  try {
    console.log('Creating tracker with data:', req.body);
    console.log('User ID:', req.user._id);

    const { routeId, busNumber } = req.body;

    // Check if driver already has active tracker
    const existingTracker = await Tracker.findOne({
      driverId: req.user._id,
      isActive: true
    });

    if (existingTracker) {
      console.log('Found existing tracker, updating...');
      // Update existing tracker
      existingTracker.routeId = routeId;
      existingTracker.busNumber = busNumber || existingTracker.busNumber;
      existingTracker.status = 'active';
      await existingTracker.save();

      await existingTracker.populate('routeId', 'name stops');
      return res.json(existingTracker);
    }

    console.log('Creating new tracker...');
    // Create new tracker
    const tracker = new Tracker({
      routeId,
      driverId: req.user._id,
      busNumber: busNumber || `BUS-${Date.now()}`,
      status: 'active'
    });

    console.log('Tracker object created:', tracker);
    const savedTracker = await tracker.save();
    console.log('Tracker saved successfully:', savedTracker);

    await savedTracker.populate('routeId', 'name stops');
    console.log('Tracker populated successfully');

    res.status(201).json(savedTracker);
  } catch (error) {
    console.error('Create tracker error:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/trackers/:id/stop
// @desc    Stop tracking (deactivate tracker)
// @access  Private (Driver)
router.post('/:id/stop', auth, driverAuth, async (req, res) => {
  try {
    const tracker = await Tracker.findOne({
      _id: req.params.id,
      driverId: req.user._id
    });

    if (!tracker) {
      return res.status(404).json({ message: 'Tracker not found' });
    }

    tracker.status = 'off_duty';
    tracker.isActive = false;
    await tracker.save();

    // Broadcast to clients in the route room to remove/hide marker
    try {
      const io = getIO();
      if (io) {
        io.to(`route:${tracker.routeId}`).emit('tracker:stopped', {
          trackerId: tracker._id
        });
      }
    } catch (emitErr) {
      console.error('Failed to emit tracker:stopped:', emitErr);
    }

    res.json({ message: 'Tracking stopped successfully' });
  } catch (error) {
    console.error('Stop tracker error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/trackers/:id/location
// @desc    Update tracker location
// @access  Private (Driver)
router.put('/:id/location', auth, driverAuth, async (req, res) => {
  try {
    const { lat, lng, speed, heading } = req.body;

    const tracker = await Tracker.findOne({
      _id: req.params.id,
      driverId: req.user._id,
      isActive: true
    });

    if (!tracker) {
      return res.status(404).json({ message: 'Active tracker not found' });
    }

    tracker.currentLocation = {
      type: 'Point',
      coordinates: [lng, lat],
      lat,
      lng
    };
    tracker.speed = speed || 0;
    tracker.heading = heading;
    tracker.lastUpdate = new Date();

    await tracker.save();

    res.json({
      message: 'Location updated successfully',
      location: tracker.currentLocation,
      speed: tracker.speed
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;