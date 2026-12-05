const express = require('express');
const GalleryCategory = require('../models/GalleryCategory');
const GalleryPhoto = require('../models/GalleryPhoto');
const WeddingStory = require('../models/WeddingStory');
const Service = require('../models/Service');
const Package = require('../models/Package');
const Review = require('../models/Review');
const WebsiteSettings = require('../models/WebsiteSettings');
const { streamBrochurePdf } = require('../utils/brochurePdf');

const router = express.Router();

// Bootstrap endpoint for initial public render
router.get('/bootstrap', async (req, res, next) => {
  try {
    const [settings, categories, photos, stories, services, packages, approvedReviews] =
      await Promise.all([
        WebsiteSettings.findOne({ singletonKey: 'primary' }).lean(),
        GalleryCategory.find({ isActive: true }).sort({ order: 1, name: 1 }).lean(),
        GalleryPhoto.find({ isPublished: true }).sort({ isFeatured: -1, order: 1, createdAt: -1 }).lean(),
        WeddingStory.find({ isPublished: true }).sort({ order: 1, createdAt: -1 }).lean(),
        Service.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
        Package.find({ isActive: true }).sort({ order: 1, price: 1 }).lean(),
        Review.find({ status: 'approved' }).sort({ createdAt: -1 }).lean()
      ]);

    const totalReviews = approvedReviews.length;
    const averageRating =
      totalReviews > 0
        ? Number((approvedReviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1))
        : 5.0;

    res.json({
      settings,
      categories,
      photos,
      stories,
      services,
      packages,
      reviews: approvedReviews,
      reviewSummary: { totalReviews, averageRating }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/gallery', async (req, res, next) => {
  try {
    const { category, search, mediaType } = req.query;
    const filter = { isPublished: true };
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (mediaType && (mediaType === 'photo' || mediaType === 'video')) {
      filter.mediaType = mediaType;
    }
    if (search && String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } }
      ];
    }
    const photos = await GalleryPhoto.find(filter).sort({ isFeatured: -1, order: 1, createdAt: -1 }).lean();
    res.json({ photos });
  } catch (err) {
    next(err);
  }
});

router.post('/gallery/:id/share', async (req, res, next) => {
  try {
    const photo = await GalleryPhoto.findByIdAndUpdate(
      req.params.id,
      { $inc: { sharesCount: 1 } },
      { new: true }
    );
    if (!photo) return res.status(404).json({ message: 'Media item not found.' });
    res.json({ sharesCount: photo.sharesCount });
  } catch (err) {
    next(err);
  }
});

router.get('/stories/:slug', async (req, res, next) => {
  try {
    const story = await WeddingStory.findOne({ slug: req.params.slug, isPublished: true }).lean();
    if (!story) return res.status(404).json({ message: 'Wedding story not found.' });
    res.json({ story });
  } catch (err) {
    next(err);
  }
});

router.get('/brochure.pdf', async (req, res, next) => {
  try {
    const [settings, packages] = await Promise.all([
      WebsiteSettings.findOne({ singletonKey: 'primary' }).lean(),
      Package.find({ isActive: true }).sort({ order: 1, price: 1 }).lean()
    ]);
    streamBrochurePdf(res, { settings: settings || {}, packages });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
