const express = require('express');
const Product = require('../models/Product');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function summarizeCart(populatedCart) {
  let subtotal = 0;
  let co2SavedKg = 0;
  let plasticAvoidedGrams = 0;
  let waterSavedLiters = 0;
  let itemCount = 0;

  const items = populatedCart
    .filter((entry) => entry.product)
    .map((entry) => {
      const p = entry.product;
      const qty = entry.quantity;
      subtotal += p.price * qty;
      co2SavedKg += (p.impact?.co2SavedKg || 0) * qty;
      plasticAvoidedGrams += (p.impact?.plasticAvoidedGrams || 0) * qty;
      waterSavedLiters += (p.impact?.waterSavedLiters || 0) * qty;
      itemCount += qty;
      return {
        product: p,
        quantity: qty,
      };
    });

  return {
    items,
    itemCount,
    subtotal: Number(subtotal.toFixed(2)),
    impact: {
      co2SavedKg: Number(co2SavedKg.toFixed(2)),
      plasticAvoidedGrams: Math.round(plasticAvoidedGrams),
      waterSavedLiters: Math.round(waterSavedLiters),
    },
  };
}

router.get('/', requireAuth, async (req, res) => {
  try {
    await req.user.populate('cart.product');
    return res.json(summarizeCart(req.user.cart));
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load cart.' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const existing = req.user.cart.find((item) => String(item.product) === String(productId));
    const nextQty = (existing ? existing.quantity : 0) + qty;
    if (nextQty > product.stock) {
      return res.status(400).json({ error: `Only ${product.stock} units available in stock.` });
    }

    if (existing) {
      existing.quantity = nextQty;
    } else {
      req.user.cart.push({ product: product._id, quantity: qty });
    }

    await req.user.save();
    await req.user.populate('cart.product');
    return res.json(summarizeCart(req.user.cart));
  } catch (err) {
    return res.status(500).json({ error: 'Failed to add item to cart.' });
  }
});

router.post('/sync', requireAuth, async (req, res) => {
  try {
    const { items = [] } = req.body;
    for (const incoming of items) {
      if (!incoming.productId) continue;
      const product = await Product.findById(incoming.productId);
      if (!product || product.stock <= 0) continue;

      const qty = Math.min(product.stock, Math.max(1, Number(incoming.quantity) || 1));
      const existing = req.user.cart.find((c) => String(c.product) === String(product._id));
      if (existing) {
        existing.quantity = Math.min(product.stock, Math.max(existing.quantity, qty));
      } else {
        req.user.cart.push({ product: product._id, quantity: qty });
      }
    }

    await req.user.save();
    await req.user.populate('cart.product');
    return res.json(summarizeCart(req.user.cart));
  } catch (err) {
    return res.status(500).json({ error: 'Failed to sync cart.' });
  }
});

router.put('/:productId', requireAuth, async (req, res) => {
  try {
    const { productId } = req.params;
    const qty = Number(req.body.quantity);

    const idx = req.user.cart.findIndex((item) => String(item.product) === productId);
    if (idx < 0) {
      return res.status(404).json({ error: 'Item not found in cart.' });
    }

    if (!qty || qty <= 0) {
      req.user.cart.splice(idx, 1);
    } else {
      const product = await Product.findById(productId);
      if (!product) {
        req.user.cart.splice(idx, 1);
      } else if (qty > product.stock) {
        return res.status(400).json({ error: `Only ${product.stock} units in stock.` });
      } else {
        req.user.cart[idx].quantity = qty;
      }
    }

    await req.user.save();
    await req.user.populate('cart.product');
    return res.json(summarizeCart(req.user.cart));
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update cart item.' });
  }
});

router.delete('/:productId', requireAuth, async (req, res) => {
  try {
    const { productId } = req.params;
    req.user.cart = req.user.cart.filter((item) => String(item.product) !== productId);
    await req.user.save();
    await req.user.populate('cart.product');
    return res.json(summarizeCart(req.user.cart));
  } catch (err) {
    return res.status(500).json({ error: 'Failed to remove item.' });
  }
});

router.delete('/', requireAuth, async (req, res) => {
  try {
    req.user.cart = [];
    await req.user.save();
    return res.json(summarizeCart([]));
  } catch (err) {
    return res.status(500).json({ error: 'Failed to clear cart.' });
  }
});

module.exports = router;
