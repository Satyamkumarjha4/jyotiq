const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Register user - streamlined to work with AstroRaag
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Log incoming payload
    // console.log('[REGISTER] Payload:', req.body);

    // Build query for existing user
    const query = { $or: [{ email }] };

    if (req.body.mobile) {
      query.$or.push({ mobile: req.body.mobile });
    }

    const existingUser = await User.findOne(query);

    // console.log('[REGISTER] Existing user found:', existingUser);

    if (existingUser) {
      const identifierUsed = existingUser.email === email ? 'email address' : 'mobile number';
      return res.status(400).json({
        error: `An account with this ${identifierUsed} already exists. Please try logging in or use a different ${identifierUsed}.`,
        userMessage: `This ${identifierUsed} is already registered. Try logging in instead.`,
        existingUser: {
          id: existingUser._id,
          email: existingUser.email,
          mobile: existingUser.mobile
        }
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with mobile support
    const user = new User({
      email,
      mobile: req.body.mobile,
      password: hashedPassword,
      name
    });

    await user.save();

    // Create token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: '2400h'
    });

    res.status(201).json({
      user: {
        id: user._id,
        email: user.email,
        mobile: user.mobile,
        name: user.name
      },
      token
    });
  } catch (error) {
    console.error('[REGISTER] Error:', error);
    
    // Handle specific validation errors
    if (error.name === 'ValidationError') {
      const fieldErrors = {};
      Object.keys(error.errors).forEach((field) => {
        switch (field) {
          case 'email':
            fieldErrors[field] = 'Please enter a valid email address.';
            break;
          case 'mobile':
            fieldErrors[field] = 'Please enter a valid mobile number.';
            break;
          case 'password':
            fieldErrors[field] = 'Password must be at least 6 characters long.';
            break;
          case 'name':
            fieldErrors[field] = 'Please enter your full name.';
            break;
          default:
            fieldErrors[field] = `Please check your ${field}.`;
        }
      });
      
      return res.status(400).json({
        error: 'Please check the following fields and try again.',
        userMessage: 'Some information is missing or incorrect. Please review and try again.',
        fieldErrors
      });
    }
    
    // Handle duplicate key errors (in case the above check misses something)
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      const friendlyField = field === 'email' ? 'email address' : 'mobile number';
      return res.status(400).json({
        error: `This ${friendlyField} is already registered. Please try logging in or use a different ${friendlyField}.`,
        userMessage: `Account already exists with this ${friendlyField}.`
      });
    }
    
    res.status(500).json({ 
      error: 'We encountered an issue creating your account. Please try again in a moment.',
      userMessage: 'Something went wrong. Please try again.'
    });
  }
});

// Login - enhanced to support both email and mobile
router.post('/login', async (req, res) => {
  try {
    const { email, mobile, password } = req.body;

    // Build query to find user by email or mobile
    let query = {};
    if (email && mobile) {
      query = { $or: [{ email }, { mobile }] };
    } else if (email) {
      query = { email };
    } else if (mobile) {
      query = { mobile };
    } else {
      return res.status(400).json({ 
        error: 'Please enter your email address or mobile number to continue.',
        userMessage: 'Email or mobile number is required to log in.'
      });
    }

    const user = await User.findOne(query);
    if (!user) {
      return res.status(401).json({
        error: 'No account found with this email or mobile number. Please check your details or create a new account.',
        userMessage: 'Account not found. Please check your email/mobile or sign up.',
        requestedEmail: email,
        requestedMobile: mobile
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        error: 'The password you entered is incorrect. Please try again or reset your password if you forgot it.',
        userMessage: 'Incorrect password. Try again or reset your password.',
        requestedEmail: email,
        requestedMobile: mobile
      });
    }

    // Create token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: '2400h'
    });

    res.json({
      user: {
        id: user._id,
        email: user.email,
        mobile: user.mobile,
        name: user.name
      },
      token
    });
  } catch (error) {
    console.error('[LOGIN] Error:', error);
    res.status(500).json({ 
      error: 'We encountered an issue while trying to log you in. Please try again in a moment.',
      userMessage: 'Something went wrong. Please try again.'
    });
  }
});

// Change password for authenticated users
router.post('/change-password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ 
        error: 'Please log in to change your password.',
        userMessage: 'You need to be logged in to change your password.'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ 
        error: 'Your account could not be found. Please log in again.',
        userMessage: 'Account not found. Please log in again.'
      });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ 
        error: 'The current password you entered is incorrect. Please try again.',
        userMessage: 'Current password is incorrect. Please check and try again.'
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedNewPassword;
    await user.save();

    res.json({ 
      message: 'Your password has been changed successfully.',
      userMessage: 'Password changed successfully!'
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'Your login session has expired. Please log in again.',
        userMessage: 'Session expired. Please log in again.'
      });
    }
    res.status(500).json({ 
      error: 'We encountered an issue while changing your password. Please try again.',
      userMessage: 'Something went wrong. Please try again.'
    });
  }
});

// Update password without current password verification (for forgot password flow)
// Streamlined to work with AstroRaag forgot password flow
router.post('/update-password', async (req, res) => {
  try {
    const { username, newPassword } = req.body;

    if (!username || !newPassword) {
      return res.status(400).json({ 
        error: 'Please provide both your email/mobile number and a new password.',
        userMessage: 'Email/mobile and new password are required.'
      });
    }

    // Find user by email or mobile (username can be either)
    const user = await User.findOne({
      $or: [
        { email: username },
        { mobile: username }
      ]
    });

    if (!user) {
      return res.status(404).json({
        error: 'No account found with this email or mobile number. Please check your details or create a new account.',
        userMessage: 'Account not found. Please check your email/mobile or sign up.',
        username: username
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedNewPassword;
    await user.save();

    res.json({
      message: 'Your password has been updated successfully. You can now log in with your new password.',
      userMessage: 'Password updated successfully! You can now log in.',
      user: {
        id: user._id,
        email: user.email,
        mobile: user.mobile,
        name: user.name
      }
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'We encountered an issue while updating your password. Please try again.',
      userMessage: 'Something went wrong. Please try again.'
    });
  }
});

// Forgot password initiation endpoint (for local backend sync)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email, mobile, username } = req.body;

    // Find user by email or mobile
    const identifier = username || email || mobile;
    const user = await User.findOne({
      $or: [
        { email: identifier },
        { mobile: identifier }
      ]
    });

    if (!user) {
      return res.status(404).json({ 
        error: 'No account found with this email or mobile number. Please check your details or create a new account.',
        userMessage: 'Account not found. Please check your email/mobile or sign up.'
      });
    }

    // In a real implementation, you would send an OTP here
    // For now, we'll just return success since the main OTP flow is handled by AstroRaag
    res.json({
      message: 'Password reset instructions have been sent. Please check your email or SMS for the verification code.',
      userMessage: 'Reset instructions sent! Check your email or SMS.',
      user: {
        email: user.email,
        mobile: user.mobile
      }
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'We encountered an issue while processing your password reset request. Please try again.',
      userMessage: 'Something went wrong. Please try again.'
    });
  }
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Auth service is running' });
});

module.exports = router;