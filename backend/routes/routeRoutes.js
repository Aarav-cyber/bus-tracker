const express = require('express');
const Route = require('../models/Route');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/routes
// @desc    Get all active routes
// @access  Public
router.get('/', async (req, res) => {
  try {
    const routes = await Route.find({ isActive: true })
      .sort({ name: 1 })
      .select('-__v');

    res.json(routes);
  } catch (error) {
    console.error('Get routes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/routes/:id
// @desc    Get route by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const route = await Route.findById(req.params.id).select('-__v');
    
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    res.json(route);
  } catch (error) {
    console.error('Get route error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/routes/search/:from/:to
// @desc    Search routes by from and to locations
// @access  Public
router.get('/search/:from/:to', async (req, res) => {
  try {
    const { from, to } = req.params;

    const routes = await Route.find({
      isActive: true,
      'stops.name': { 
        $all: [
          new RegExp(from, 'i'),
          new RegExp(to, 'i')
        ]
      }
    }).select('-__v');

    res.json(routes);
  } catch (error) {
    console.error('Search routes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/routes
// @desc    Create new route (admin only)
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, stops, fare, estimatedDuration } = req.body;

    const route = new Route({
      name,
      description,
      stops,
      fare,
      estimatedDuration
    });

    const savedRoute = await route.save();
    res.status(201).json(savedRoute);
  } catch (error) {
    console.error('Create route error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;