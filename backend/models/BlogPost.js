const mongoose = require('mongoose');

const blogPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Zero Waste', 'Circular Fashion', 'Climate Action', 'Eco Home'],
    },
    readTime: {
      type: String,
      default: '4 min read',
    },
    author: {
      type: String,
      required: true,
    },
    excerpt: {
      type: String,
      required: true,
    },
    content: [
      {
        type: String,
      },
    ],
    impactTip: {
      type: String,
      required: true,
    },
    accentColor: {
      type: String,
      default: '#2d6a4f',
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BlogPost', blogPostSchema);
