const express = require('express');
const { z } = require('zod');
const ContactEnquiry = require('../models/ContactEnquiry');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const { protectAdmin } = require('../middleware/auth');
const { sendNotificationEmail } = require('../config/email');

const router = express.Router();

// Public: submit contact enquiry
router.post('/enquiry', async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(2, 'Name is required'),
      email: z.string().email('Valid email is required'),
      phone: z.string().min(8, 'Valid phone number is required'),
      subject: z.string().optional().default('General Enquiry'),
      message: z.string().min(5, 'Please write a short message')
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const enquiry = await ContactEnquiry.create(parsed.data);

    await sendNotificationEmail({
      subject: `Contact Form Enquiry from ${parsed.data.name}`,
      text: `Name: ${parsed.data.name}\nEmail: ${parsed.data.email}\nPhone: ${parsed.data.phone}\nSubject: ${parsed.data.subject}\nMessage: ${parsed.data.message}`,
      html: `
        <h3>New Contact Enquiry - WIDELENSBY AMOL</h3>
        <p><strong>Name:</strong> ${parsed.data.name}</p>
        <p><strong>Email:</strong> ${parsed.data.email}</p>
        <p><strong>Phone:</strong> ${parsed.data.phone}</p>
        <p><strong>Subject:</strong> ${parsed.data.subject}</p>
        <p><strong>Message:</strong> ${parsed.data.message}</p>
      `
    });

    res.status(201).json({
      message: 'Thank you for reaching out! Our studio will reply shortly.',
      enquiry
    });
  } catch (err) {
    next(err);
  }
});

// Public: newsletter subscription
router.post('/newsletter', async (req, res, next) => {
  try {
    const schema = z.object({
      email: z.string().email('Please enter a valid email address')
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const existing = await NewsletterSubscriber.findOne({ email: parsed.data.email.toLowerCase() });
    if (existing) {
      return res.json({ message: 'You are already subscribed to our journal and seasonal offers.' });
    }

    await NewsletterSubscriber.create({ email: parsed.data.email.toLowerCase() });
    res.status(201).json({ message: 'Welcome! You are subscribed to WIDELENSBY AMOL updates.' });
  } catch (err) {
    next(err);
  }
});

// Admin: manage enquiries & newsletter
router.get('/enquiries', protectAdmin, async (req, res, next) => {
  try {
    const enquiries = await ContactEnquiry.find().sort({ createdAt: -1 }).lean();
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.patch('/enquiries/:id', protectAdmin, async (req, res, next) => {
  try {
    const enquiry = await ContactEnquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
    res.json({ enquiry });
  } catch (err) {
    next(err);
  }
});

router.delete('/enquiries/:id', protectAdmin, async (req, res, next) => {
  try {
    await ContactEnquiry.findByIdAndDelete(req.params.id);
    res.json({ message: 'Enquiry deleted.' });
  } catch (err) {
    next(err);
  }
});

router.get('/newsletter', protectAdmin, async (req, res, next) => {
  try {
    const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 }).lean();
    res.json({ subscribers });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
