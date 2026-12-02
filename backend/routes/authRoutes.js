const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    savedImpact: user.savedImpact,
    wishlist: user.wishlist || [],
    createdAt: user.createdAt,
  };
}

function signToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      savedImpact: {
        co2SavedKg: 0,
        plasticAvoidedGrams: 0,
        waterSavedLiters: 0,
        treesPlanted: 1,
      },
    });

    const token = signToken(user._id);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create account.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to sign in.' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const orderCount = await Order.countDocuments({ user: req.user._id });
    return res.json({
      user: sanitizeUser(req.user),
      orderCount,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load profile.' });
  }
});

router.post('/wishlist/:productId', requireAuth, async (req, res) => {
  try {
    const { productId } = req.params;
    const idx = req.user.wishlist.findIndex((id) => String(id) === productId);
    if (idx >= 0) {
      req.user.wishlist.splice(idx, 1);
    } else {
      req.user.wishlist.push(productId);
    }
    await req.user.save();
    return res.json({ wishlist: req.user.wishlist });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update wishlist.' });
  }
});

module.exports = router;
