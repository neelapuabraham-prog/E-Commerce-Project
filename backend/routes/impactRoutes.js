const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');

const router = express.Router();

router.get('/summary', async (req, res) => {
  try {
    const [orderAgg, productCount] = await Promise.all([
      Order.aggregate([
        {
          $group: {
            _id: null,
            orders: { $sum: 1 },
            co2SavedKg: { $sum: '$totalImpact.co2SavedKg' },
            plasticAvoidedGrams: { $sum: '$totalImpact.plasticAvoidedGrams' },
            waterSavedLiters: { $sum: '$totalImpact.waterSavedLiters' },
            treesPlanted: { $sum: '$totalImpact.treesPlanted' },
          },
        },
      ]),
      Product.countDocuments(),
    ]);

    const live = orderAgg[0] || {
      orders: 0,
      co2SavedKg: 0,
      plasticAvoidedGrams: 0,
      waterSavedLiters: 0,
      treesPlanted: 0,
    };

    return res.json({
      community: {
        co2SavedKg: Number((1420 + live.co2SavedKg).toFixed(1)),
        plasticAvoidedKg: Number((385 + live.plasticAvoidedGrams / 1000).toFixed(1)),
        waterSavedLiters: Math.round(48500 + live.waterSavedLiters),
        treesPlanted: 640 + live.treesPlanted,
        verifiedProducts: productCount,
        totalOrders: 312 + live.orders,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to calculate community impact.' });
  }
});

module.exports = router;
