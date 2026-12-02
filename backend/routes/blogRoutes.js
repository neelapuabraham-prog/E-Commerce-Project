const express = require('express');
const BlogPost = require('../models/BlogPost');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    const posts = await BlogPost.find(filter).sort({ publishedAt: -1 }).lean();
    return res.json({ posts });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load eco-blog articles.' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const post = await BlogPost.findOne({ slug: req.params.slug }).lean();
    if (!post) {
      return res.status(404).json({ error: 'Article not found.' });
    }
    return res.json({ post });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load article.' });
  }
});

module.exports = router;
