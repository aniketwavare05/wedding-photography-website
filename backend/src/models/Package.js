const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    price: { type: Number, required: true },
    priceFormatted: { type: String, required: true },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    features: [{ type: String, required: true }],
    badge: { type: String, default: '' },
    isPopular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Package', packageSchema, 'Packages');
