const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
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
      enum: [
        'Zero Waste Home',
        'Personal Care',
        'Sustainable Fashion',
        'Kitchen & Dining',
        'Solar & Eco Tech',
        'Eco Stationery',
      ],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 25,
    },
    shortDescription: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    materials: [
      {
        type: String,
      },
    ],
    origin: {
      type: String,
      default: 'Fair-Trade Certified Workshop',
    },
    endOfLife: {
      type: String,
      default: '100% Home Compostable / Recyclable',
    },
    certifications: [
      {
        type: String,
      },
    ],
    ecoScore: {
      type: String,
      enum: ['A+', 'A', 'B+'],
      default: 'A',
    },
    impact: {
      co2SavedKg: { type: Number, required: true, default: 1.5 },
      plasticAvoidedGrams: { type: Number, required: true, default: 120 },
      waterSavedLiters: { type: Number, required: true, default: 45 },
    },
    imageTheme: {
      accent: { type: String, default: '#2d6a4f' },
      bg: { type: String, default: '#e9f5db' },
      icon: { type: String, default: 'leaf' },
    },
    featured: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', shortDescription: 'text', description: 'text', materials: 'text' });

module.exports = mongoose.model('Product', productSchema);
