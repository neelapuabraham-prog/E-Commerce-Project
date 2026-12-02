const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    impact: {
      co2SavedKg: { type: Number, default: 0 },
      plasticAvoidedGrams: { type: Number, default: 0 },
      waterSavedLiters: { type: Number, default: 0 },
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true },
    },
    paymentMethod: {
      type: String,
      enum: ['Carbon-Neutral UPI', 'RuPay / EcoPay Card', 'Green Wallet', 'EcoPay Card'],
      default: 'Carbon-Neutral UPI',
    },
    promoCode: {
      type: String,
      default: null,
    },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    shippingCost: { type: Number, default: 0 },
    total: { type: Number, required: true },
    totalImpact: {
      co2SavedKg: { type: Number, default: 0 },
      plasticAvoidedGrams: { type: Number, default: 0 },
      waterSavedLiters: { type: Number, default: 0 },
      treesPlanted: { type: Number, default: 1 },
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Packed Plastic-Free', 'Carbon-Neutral Transit', 'Delivered'],
      default: 'Confirmed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
