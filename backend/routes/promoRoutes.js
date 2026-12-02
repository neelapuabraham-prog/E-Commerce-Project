const express = require('express');
const PromoCode = require('../models/PromoCode');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const promos = await PromoCode.find({ active: true }).sort({ discountPercent: 1 }).lean();
    return res.json({ promos });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load promotions.' });
  }
});

router.post('/validate', async (req, res) => {
  try {
    const { code, subtotal = 0 } = req.body;
    if (!code || !code.trim()) {
      return res.status(400).json({ error: 'Please enter a promo code.' });
    }

    const promo = await PromoCode.findOne({ code: code.trim().toUpperCase(), active: true }).lean();
    if (!promo) {
      return res.status(404).json({ error: 'Invalid or expired promo code.' });
    }

    const numericSubtotal = Number(subtotal) || 0;
    if (numericSubtotal < promo.minOrderAmount) {
      return res.status(400).json({
        error: `Add ₹${Math.ceil(promo.minOrderAmount - numericSubtotal)} more to unlock ${promo.code}.`,
      });
    }

    const discountAmount = Number(((numericSubtotal * promo.discountPercent) / 100).toFixed(2));
    return res.json({
      valid: true,
      promo: {
        code: promo.code,
        discountPercent: promo.discountPercent,
        description: promo.description,
      },
      discountAmount,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to validate promo code.' });
  }
});

module.exports = router;
