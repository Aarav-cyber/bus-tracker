const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { sendOTP, sendWelcomeMessage } = require('../utils/otpService');

const router = express.Router();

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @route   POST /api/auth/register
// @desc    Register user with phone number
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, phone, password, role = 'user' } = req.body;

    // Validate Indian phone number format
    if (!phone || !/^(\+91|91)?[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ message: 'Please enter a valid Indian phone number (e.g., +919876543210 or 9876543210)' });
    }

    // Check if user exists
    const userExists = await User.findOne({ phone });
    if (userExists) {
      return res.status(400).json({ message: 'User with this phone number already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      phone,
      password,
      role
    });

    // Generate and send OTP
    const otp = user.generateOTP();
    await user.save();

    // Send OTP via SMS
    const smsResult = await sendOTP(phone, otp);
    
    if (!smsResult.success) {
      return res.status(500).json({ message: 'Failed to send OTP. Please try again.' });
    }

    res.status(201).json({
      message: 'User registered successfully. OTP sent to your phone.',
      phone: phone,
      requiresOTP: true
    });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'User with this phone number already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/login
// @desc    Login user with phone number
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { phone, password, role } = req.body;

    // Validate Indian phone number format
    if (!phone || !/^(\+91|91)?[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ message: 'Please enter a valid Indian phone number (e.g., +919876543210 or 9876543210)' });
    }

    // Check for user
    const user = await User.findOne({ phone, isActive: true });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check role if specified
    if (role && user.role !== role) {
      return res.status(403).json({ message: `Access denied. ${role} role required.` });
    }

    // Generate and send OTP for login
    const otp = user.generateOTP();
    await user.save();

    // Send OTP via SMS
    const smsResult = await sendOTP(phone, otp);
    
    if (!smsResult.success) {
      return res.status(500).json({ message: 'Failed to send OTP. Please try again.' });
    }

    res.json({
      message: 'OTP sent to your phone. Please verify to complete login.',
      phone: phone,
      requiresOTP: true
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/verify-otp
// @desc    Verify OTP for registration or login
// @access  Public
router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, otp, type = 'login' } = req.body; // type: 'register' or 'login'

    // Validate Indian phone number format
    if (!phone || !/^(\+91|91)?[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ message: 'Please enter a valid Indian phone number (e.g., +919876543210 or 9876543210)' });
    }

    // Find user
    const user = await User.findOne({ phone, isActive: true });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify OTP
    if (!user.verifyOTP(otp)) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Clear OTP after successful verification
    user.clearOTP();
    
    if (type === 'register') {
      // Mark phone as verified for new registrations
      user.isPhoneVerified = true;
      await user.save();
      
      // Send welcome message
      await sendWelcomeMessage(phone, user.name);
    }

    // Generate token
    const token = generateToken(user._id, user.role);

    res.json({
      message: type === 'register' ? 'Registration completed successfully' : 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        isPhoneVerified: user.isPhoneVerified
      }
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/resend-otp
// @desc    Resend OTP
// @access  Public
router.post('/resend-otp', async (req, res) => {
  try {
    const { phone } = req.body;

    // Validate Indian phone number format
    if (!phone || !/^(\+91|91)?[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ message: 'Please enter a valid Indian phone number (e.g., +919876543210 or 9876543210)' });
    }

    // Find user
    const user = await User.findOne({ phone, isActive: true });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate new OTP
    const otp = user.generateOTP();
    await user.save();

    // Send OTP via SMS
    const smsResult = await sendOTP(phone, otp);
    
    if (!smsResult.success) {
      return res.status(500).json({ message: 'Failed to send OTP. Please try again.' });
    }

    res.json({
      message: 'OTP resent successfully',
      phone: phone
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        phone: req.user.phone,
        role: req.user.role,
        isPhoneVerified: req.user.isPhoneVerified
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;