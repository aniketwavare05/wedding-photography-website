const mongoose = require('mongoose');

const galleryPhotoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    category: { type: String, required: true, trim: true },
    mediaType: { type: String, enum: ['photo', 'video'], default: 'photo' },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    publicId: { type: String, default: '' },
    aspectRatio: { type: String, enum: ['portrait', 'landscape', 'square'], default: 'portrait' },
    tags: [{ type: String, trim: true }],
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    sharesCount: { type: Number, default: 0 },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

galleryPhotoSchema.index({ category: 1, isPublished: 1 });
galleryPhotoSchema.index({ title: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('GalleryPhoto', galleryPhotoSchema, 'GalleryPhotos');
