const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const PromoCode = require('../models/PromoCode');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/mine', requireAuth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load orders.' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod = 'Carbon-Neutral UPI', promoCode, items: bodyItems } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.postalCode ||
      !shippingAddress.country
    ) {
      return res.status(400).json({ error: 'Complete shipping address is required.' });
    }

    await req.user.populate('cart.product');
    let sourceItems = req.user.cart
      .filter((c) => c.product)
      .map((c) => ({ product: c.product, quantity: c.quantity }));

    if (sourceItems.length === 0 && Array.isArray(bodyItems) && bodyItems.length > 0) {
      for (const entry of bodyItems) {
        const prod = await Product.findById(entry.productId);
        if (prod) {
          sourceItems.push({ product: prod, quantity: Math.max(1, Number(entry.quantity) || 1) });
        }
      }
    }

    if (sourceItems.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }

    let subtotal = 0;
    let co2SavedKg = 0;
    let plasticAvoidedGrams = 0;
    let waterSavedLiters = 0;
    const orderItems = [];

    for (const entry of sourceItems) {
      const prod = entry.product;
      if (entry.quantity > prod.stock) {
        return res.status(400).json({ error: `Insufficient stock for ${prod.name}.` });
      }
      subtotal += prod.price * entry.quantity;
      co2SavedKg += (prod.impact?.co2SavedKg || 0) * entry.quantity;
      plasticAvoidedGrams += (prod.impact?.plasticAvoidedGrams || 0) * entry.quantity;
      waterSavedLiters += (prod.impact?.waterSavedLiters || 0) * entry.quantity;

      orderItems.push({
        product: prod._id,
        name: prod.name,
        price: prod.price,
        quantity: entry.quantity,
        impact: {
          co2SavedKg: Number(((prod.impact?.co2SavedKg || 0) * entry.quantity).toFixed(2)),
          plasticAvoidedGrams: Math.round((prod.impact?.plasticAvoidedGrams || 0) * entry.quantity),
          waterSavedLiters: Math.round((prod.impact?.waterSavedLiters || 0) * entry.quantity),
        },
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    let discount = 0;
    let appliedCode = null;

    if (promoCode && promoCode.trim()) {
      const promo = await PromoCode.findOne({ code: promoCode.trim().toUpperCase(), active: true });
      if (!promo) {
        return res.status(400).json({ error: 'Promo code is invalid or expired.' });
      }
      if (subtotal < promo.minOrderAmount) {
        return res.status(400).json({
          error: `Promo code ${promo.code} requires a minimum order of ₹${promo.minOrderAmount}.`,
        });
      }
      discount = Number(((subtotal * promo.discountPercent) / 100).toFixed(2));
      appliedCode = promo.code;
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shippingCost = discountedSubtotal >= 999 ? 0 : 79;
    const total = Number((discountedSubtotal + shippingCost).toFixed(2));
    const treesPlanted = Math.max(1, Math.floor(total / 1000));

    const orderNumber = `ECO-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const order = await Order.create({
      user: req.user._id,
      orderNumber,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: shippingAddress.country.trim(),
      },
      paymentMethod,
      promoCode: appliedCode,
      subtotal,
      discount,
      shippingCost,
      total,
      totalImpact: {
        co2SavedKg: Number(co2SavedKg.toFixed(2)),
        plasticAvoidedGrams: Math.round(plasticAvoidedGrams),
        waterSavedLiters: Math.round(waterSavedLiters),
        treesPlanted,
      },
      status: 'Confirmed',
    });

    for (const entry of sourceItems) {
      await Product.findByIdAndUpdate(entry.product._id, {
        $inc: { stock: -entry.quantity },
      });
    }

    req.user.savedImpact = {
      co2SavedKg: Number(((req.user.savedImpact?.co2SavedKg || 0) + co2SavedKg).toFixed(2)),
      plasticAvoidedGrams: Math.round((req.user.savedImpact?.plasticAvoidedGrams || 0) + plasticAvoidedGrams),
      waterSavedLiters: Math.round((req.user.savedImpact?.waterSavedLiters || 0) + waterSavedLiters),
      treesPlanted: (req.user.savedImpact?.treesPlanted || 0) + treesPlanted,
    };
    req.user.cart = [];
    await req.user.save();

    return res.status(201).json({
      order,
      savedImpact: req.user.savedImpact,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to place order.' });
  }
});

module.exports = router;
