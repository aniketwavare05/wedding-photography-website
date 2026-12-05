const express = require('express');
const { z } = require('zod');
const Review = require('../models/Review');
const { protectAdmin } = require('../middleware/auth');
const { imageOnlyUpload } = require('../middleware/upload');
const { uploadMediaBuffer } = require('../config/cloudinary');

const router = express.Router();

const reviewSchema = z.object({
  customerName: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email'),
  rating: z.coerce.number().int().min(1).max(5),
  message: z.string().min(10, 'Please share a few words about your experience (at least 10 characters)'),
  weddingDate: z.string().optional().default(''),
  eventLocation: z.string().optional().default('')
});

// Public: submit a customer review (ALWAYS saved as pending, never published automatically)
router.post('/', imageOnlyUpload.single('customerPhoto'), async (req, res, next) => {
  try {
    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    let customerPhotoUrl = '';
    if (req.file) {
      const uploaded = await uploadMediaBuffer(req.file, 'widelensby_amol/reviews');
      customerPhotoUrl = uploaded.url;
    }

    const review = await Review.create({
      ...parsed.data,
      customerPhoto: customerPhotoUrl,
      status: 'pending' // Never auto-publish
    });

    res.status(201).json({
      message: 'Thank you for your kind feedback! Your review has been submitted for approval.',
      reviewId: review._id
    });
  } catch (err) {
    next(err);
  }
});

// Public: approved reviews only
router.get('/approved', async (req, res, next) => {
  try {
    const reviews = await Review.find({ status: 'approved' }).sort({ createdAt: -1 }).lean();
    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
        : 5.0;
    res.json({ reviews, averageRating, totalReviews });
  } catch (err) {
    next(err);
  }
});

// Admin: list all reviews
router.get('/', protectAdmin, async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { status } : {};
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// Admin: approve or reject review
router.patch('/:id/status', protectAdmin, async (req, res, next) => {
  try {
    const schema = z.object({ status: z.enum(['pending', 'approved', 'rejected']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid review status.' });
    }
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status: parsed.data.status },
      { new: true }
    );
    if (!review) return res.status(404).json({ message: 'Review not found.' });
    res.json({ review });
  } catch (err) {
    next(err);
  }
});

// Admin: delete review
router.delete('/:id', protectAdmin, async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found.' });
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
