const mongoose = require('mongoose');

const weddingStorySchema = new mongoose.Schema(
  {
    coupleNames: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    weddingDate: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    coverImage: { type: String, required: true },
    galleryImages: [{ type: String }],
    shortSummary: { type: String, required: true },
    description: { type: String, required: true },
    highlightVideoUrl: { type: String, default: '' },
    category: { type: String, default: 'Royal Heritage Wedding' },
    isFeatured: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeddingStory', weddingStorySchema, 'WeddingStories');
