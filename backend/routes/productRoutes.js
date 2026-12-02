const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Review = require('../models/Review');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const ECO_SCORE_RANK = { 'A+': 3, A: 2, 'B+': 1 };

router.get('/categories', async (req, res) => {
  try {
    const summary = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgCo2SavedKg: { $avg: '$impact.co2SavedKg' },
          minPrice: { $min: '$price' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return res.json({
      categories: summary.map((item) => ({
        name: item._id,
        count: item.count,
        avgCo2SavedKg: Number(item.avgCo2SavedKg.toFixed(1)),
        minPrice: item.minPrice,
      })),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load categories.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { q, category, cert, ecoScore, minPrice, maxPrice, featured, sort = 'featured' } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (cert && cert !== 'All') {
      filter.certifications = cert;
    }

    if (ecoScore && ecoScore !== 'All') {
      filter.ecoScore = ecoScore;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== '' && maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { description: regex },
        { category: regex },
        { materials: regex },
        { certifications: regex },
      ];
    }

    let sortObj = { featured: -1, createdAt: -1 };
    if (sort === 'price-asc') sortObj = { price: 1 };
    else if (sort === 'price-desc') sortObj = { price: -1 };
    else if (sort === 'rating') sortObj = { rating: -1, reviewCount: -1 };
    else if (sort === 'newest') sortObj = { createdAt: -1 };

    let products = await Product.find(filter).sort(sortObj).lean();

    if (sort === 'eco-score') {
      products.sort((a, b) => {
        const diff = (ECO_SCORE_RANK[b.ecoScore] || 0) - (ECO_SCORE_RANK[a.ecoScore] || 0);
        if (diff !== 0) return diff;
        return (b.impact?.co2SavedKg || 0) - (a.impact?.co2SavedKg || 0);
      });
    }

    return res.json({ products, total: products.length });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load products.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
    const product = await Product.findOne(query).lean();

    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 }).lean();
    return res.json({ product, reviews });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load product details.' });
  }
});

router.post('/:id/reviews', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, title, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }
    if (!title || !comment) {
      return res.status(400).json({ error: 'Review title and comment are required.' });
    }

    const review = await Review.create({
      product: product._id,
      user: req.user._id,
      authorName: req.user.name,
      rating: numericRating,
      title: title.trim(),
      comment: comment.trim(),
      verifiedEcoBuyer: true,
    });

    const stats = await Review.aggregate([
      { $match: { product: product._id } },
      {
        $group: {
          _id: '$product',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      product.rating = Number(stats[0].avgRating.toFixed(1));
      product.reviewCount = stats[0].count;
      await product.save();
    }

    const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 }).lean();
    return res.status(201).json({ review, product, reviews });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to submit review.' });
  }
});

module.exports = router;
