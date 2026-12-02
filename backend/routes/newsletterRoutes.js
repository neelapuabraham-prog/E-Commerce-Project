const express = require('express');
const Newsletter = require('../models/Newsletter');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { email, interests = ['Zero Waste Tips', 'Eco Drops'] } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const normalized = email.trim().toLowerCase();
    const existing = await Newsletter.findOne({ email: normalized });
    if (existing) {
      return res.json({
        alreadySubscribed: true,
        message: 'You are already part of the EcoCart community! Use code FIRST10 for 10% off.',
      });
    }

    await Newsletter.create({
      email: normalized,
      interests: Array.isArray(interests) && interests.length ? interests : ['Zero Waste Tips'],
    });

    return res.status(201).json({
      alreadySubscribed: false,
      message: 'Welcome to EcoCart! Check your green inbox — use code FIRST10 for 10% off your first order.',
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to subscribe to newsletter.' });
  }
});

module.exports = router;
