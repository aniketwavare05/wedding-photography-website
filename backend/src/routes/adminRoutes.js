const express = require('express');
const GalleryCategory = require('../models/GalleryCategory');
const GalleryPhoto = require('../models/GalleryPhoto');
const WeddingStory = require('../models/WeddingStory');
const Service = require('../models/Service');
const Package = require('../models/Package');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const ContactEnquiry = require('../models/ContactEnquiry');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const Customer = require('../models/Customer');
const WebsiteSettings = require('../models/WebsiteSettings');
const { protectAdmin } = require('../middleware/auth');
const { mediaUpload } = require('../middleware/upload');
const { uploadMediaBuffer, deleteMediaAsset, hasCloudinaryConfig } = require('../config/cloudinary');

const router = express.Router();

router.use(protectAdmin);

function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Dashboard Overview Metrics
router.get('/overview', async (req, res, next) => {
  try {
    const [
      totalBookings,
      confirmedBookings,
      pendingBookings,
      totalPhotos,
      totalReviews,
      pendingReviews,
      totalEnquiries,
      totalSubscribers,
      recentBookings
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'Confirmed' }),
      Booking.countDocuments({ status: 'New Enquiry' }),
      GalleryPhoto.countDocuments(),
      Review.countDocuments(),
      Review.countDocuments({ status: 'pending' }),
      ContactEnquiry.countDocuments(),
      NewsletterSubscriber.countDocuments(),
      Booking.find().sort({ createdAt: -1 }).limit(5).lean()
    ]);

    res.json({
      stats: {
        totalEnquiries: totalBookings + totalEnquiries,
        totalBookings,
        confirmedBookings,
        pendingEnquiries: pendingBookings,
        totalGalleryPhotos: totalPhotos,
        totalCustomerReviews: totalReviews,
        pendingReviews,
        contactEnquiries: totalEnquiries,
        newsletterSubscribers: totalSubscribers
      },
      storageProvider: hasCloudinaryConfig ? 'Cloudinary' : 'Local Storage (/uploads)',
      recentBookings
    });
  } catch (err) {
    next(err);
  }
});

// ---------------- GALLERY CATEGORIES ----------------
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await GalleryCategory.find().sort({ order: 1, name: 1 }).lean();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.post('/categories', async (req, res, next) => {
  try {
    const { name, description, order, isActive } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }
    const category = await GalleryCategory.create({
      name: name.trim(),
      slug: toSlug(name),
      description: description || '',
      order: Number(order || 0),
      isActive: isActive !== false
    });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    await GalleryCategory.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
});

// ---------------- GALLERY PHOTOS & VIDEOS ----------------
router.get('/gallery', async (req, res, next) => {
  try {
    const photos = await GalleryPhoto.find().sort({ createdAt: -1 }).lean();
    res.json({ photos });
  } catch (err) {
    next(err);
  }
});

router.post('/gallery/upload', mediaUpload.array('files', 12), async (req, res, next) => {
  try {
    const files = req.files || [];
    const {
      title,
      description = '',
      category = 'Wedding Photography',
      aspectRatio = 'portrait',
      isFeatured = 'false',
      isPublished = 'true',
      videoUrl = ''
    } = req.body;

    // Allow linking an external video URL OR uploading media files
    if (files.length === 0 && videoUrl.trim()) {
      const created = await GalleryPhoto.create({
        title: title || 'Wedding Highlight Film',
        description,
        category,
        mediaType: 'video',
        url: videoUrl.trim(),
        aspectRatio: 'landscape',
        isFeatured: isFeatured === 'true' || isFeatured === true,
        isPublished: isPublished !== 'false' && isPublished !== false
      });
      return res.status(201).json({ photos: [created] });
    }

    if (files.length === 0) {
      return res.status(400).json({ message: 'Please select at least one photo or video file.' });
    }

    const createdPhotos = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const uploaded = await uploadMediaBuffer(file, 'widelensby_amol/gallery');
      const fallbackTitle = file.originalname.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
      const itemTitle =
        files.length === 1 && title
          ? title.trim()
          : title
          ? `${title.trim()} (${i + 1})`
          : fallbackTitle;

      const doc = await GalleryPhoto.create({
        title: itemTitle,
        description,
        category,
        mediaType: uploaded.mediaType,
        url: uploaded.url,
        publicId: uploaded.publicId,
        aspectRatio: uploaded.mediaType === 'video' ? 'landscape' : aspectRatio,
        isFeatured: isFeatured === 'true' || isFeatured === true,
        isPublished: isPublished !== 'false' && isPublished !== false
      });
      createdPhotos.push(doc);
    }

    res.status(201).json({ photos: createdPhotos });
  } catch (err) {
    next(err);
  }
});

router.patch('/gallery/:id', async (req, res, next) => {
  try {
    const allowed = ['title', 'description', 'category', 'aspectRatio', 'isFeatured', 'isPublished', 'order'];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    const photo = await GalleryPhoto.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!photo) return res.status(404).json({ message: 'Photo not found.' });
    res.json({ photo });
  } catch (err) {
    next(err);
  }
});

router.delete('/gallery/:id', async (req, res, next) => {
  try {
    const photo = await GalleryPhoto.findByIdAndDelete(req.params.id);
    if (!photo) return res.status(404).json({ message: 'Photo not found.' });
    await deleteMediaAsset(photo.publicId, photo.mediaType);
    res.json({ message: 'Photo deleted.' });
  } catch (err) {
    next(err);
  }
});

// ---------------- PACKAGES ----------------
router.get('/packages', async (req, res, next) => {
  try {
    const packages = await Package.find().sort({ order: 1, price: 1 }).lean();
    res.json({ packages });
  } catch (err) {
    next(err);
  }
});

router.post('/packages', async (req, res, next) => {
  try {
    const { name, price, priceFormatted, tagline, description, features, badge, isPopular, isActive, order } =
      req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ message: 'Package name and price are required.' });
    }
    const numericPrice = Number(price);
    const formatted = priceFormatted || `₹${numericPrice.toLocaleString('en-IN')}`;
    const pkg = await Package.create({
      name: name.trim(),
      slug: `${toSlug(name)}-${Date.now().toString().slice(-4)}`,
      price: numericPrice,
      priceFormatted: formatted,
      tagline: tagline || '',
      description: description || '',
      features: Array.isArray(features) ? features : [],
      badge: badge || '',
      isPopular: Boolean(isPopular),
      isActive: isActive !== false,
      order: Number(order || 0)
    });
    res.status(201).json({ package: pkg });
  } catch (err) {
    next(err);
  }
});

router.patch('/packages/:id', async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.price !== undefined && !data.priceFormatted) {
      data.priceFormatted = `₹${Number(data.price).toLocaleString('en-IN')}`;
    }
    const pkg = await Package.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!pkg) return res.status(404).json({ message: 'Package not found.' });
    res.json({ package: pkg });
  } catch (err) {
    next(err);
  }
});

router.delete('/packages/:id', async (req, res, next) => {
  try {
    await Package.findByIdAndDelete(req.params.id);
    res.json({ message: 'Package deleted.' });
  } catch (err) {
    next(err);
  }
});

// ---------------- WEDDING STORIES ----------------
router.get('/stories', async (req, res, next) => {
  try {
    const stories = await WeddingStory.find().sort({ order: 1, createdAt: -1 }).lean();
    res.json({ stories });
  } catch (err) {
    next(err);
  }
});

router.post('/stories', async (req, res, next) => {
  try {
    const {
      coupleNames,
      weddingDate,
      location,
      coverImage,
      galleryImages,
      shortSummary,
      description,
      highlightVideoUrl,
      category,
      isFeatured,
      isPublished
    } = req.body;
    const story = await WeddingStory.create({
      coupleNames,
      slug: `${toSlug(coupleNames)}-${Date.now().toString().slice(-4)}`,
      weddingDate,
      location,
      coverImage: coverImage || '/images/hero-wedding.jpg',
      galleryImages: Array.isArray(galleryImages) ? galleryImages : [],
      shortSummary: shortSummary || description?.slice(0, 140) || '',
      description,
      highlightVideoUrl: highlightVideoUrl || '',
      category: category || 'Wedding Story',
      isFeatured: isFeatured !== false,
      isPublished: isPublished !== false
    });
    res.status(201).json({ story });
  } catch (err) {
    next(err);
  }
});

router.patch('/stories/:id', async (req, res, next) => {
  try {
    const story = await WeddingStory.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!story) return res.status(404).json({ message: 'Story not found.' });
    res.json({ story });
  } catch (err) {
    next(err);
  }
});

router.delete('/stories/:id', async (req, res, next) => {
  try {
    await WeddingStory.findByIdAndDelete(req.params.id);
    res.json({ message: 'Story deleted.' });
  } catch (err) {
    next(err);
  }
});

// ---------------- SERVICES ----------------
router.get('/services', async (req, res, next) => {
  try {
    const services = await Service.find().sort({ order: 1 }).lean();
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.patch('/services/:id', async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!service) return res.status(404).json({ message: 'Service not found.' });
    res.json({ service });
  } catch (err) {
    next(err);
  }
});

// ---------------- WEBSITE SETTINGS & CUSTOMERS ----------------
router.get('/settings', async (req, res, next) => {
  try {
    const settings = await WebsiteSettings.findOne({ singletonKey: 'primary' }).lean();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const settings = await WebsiteSettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: req.body },
      { new: true, upsert: true }
    );
    res.json({ settings, message: 'Website settings updated successfully.' });
  } catch (err) {
    next(err);
  }
});

router.get('/customers', async (req, res, next) => {
  try {
    const customers = await Customer.find().sort({ lastEnquiryAt: -1 }).lean();
    res.json({ customers });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
