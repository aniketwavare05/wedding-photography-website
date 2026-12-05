const express = require('express');
const { z } = require('zod');
const Booking = require('../models/Booking');
const Customer = require('../models/Customer');
const { protectAdmin } = require('../middleware/auth');
const { sendNotificationEmail } = require('../config/email');

const router = express.Router();

const bookingSchema = z.object({
  customerName: z.string().min(2, 'Please enter your full name'),
  phone: z.string().min(8, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email address'),
  eventType: z.string().min(2, 'Please select an event type'),
  weddingDate: z.string().min(4, 'Please select an event or wedding date'),
  eventLocation: z.string().min(2, 'Please enter the event location'),
  selectedPackage: z.string().min(2, 'Please select a package'),
  estimatedBudget: z.string().optional().default(''),
  additionalRequirements: z.string().optional().default(''),
  message: z.string().optional().default(''),
  clientPrivacyAccepted: z.boolean().refine((v) => v === true, {
    message: 'Please accept the client privacy & booking terms'
  }),
  allowPromoShowcase: z.boolean().optional().default(true)
});

// Public booking enquiry submission
router.post('/', async (req, res, next) => {
  try {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const booking = await Booking.create(parsed.data);

    // Upsert customer record
    await Customer.findOneAndUpdate(
      { email: parsed.data.email.toLowerCase() },
      {
        $set: {
          name: parsed.data.customerName,
          phone: parsed.data.phone,
          city: parsed.data.eventLocation,
          lastEnquiryAt: new Date()
        },
        $inc: { totalBookings: 1 }
      },
      { upsert: true, new: true }
    );

    // Send admin notification email (graceful preview if SMTP unconfigured)
    await sendNotificationEmail({
      subject: `New Wedding Booking Enquiry: ${parsed.data.customerName} (${parsed.data.selectedPackage})`,
      text: `Customer: ${parsed.data.customerName}\nPhone: ${parsed.data.phone}\nEmail: ${parsed.data.email}\nEvent: ${parsed.data.eventType}\nDate: ${parsed.data.weddingDate}\nLocation: ${parsed.data.eventLocation}\nPackage: ${parsed.data.selectedPackage}\nBudget: ${parsed.data.estimatedBudget}\nMessage: ${parsed.data.message}`,
      html: `
        <h2>New Booking Enquiry - WIDELENSBY AMOL</h2>
        <p><strong>Name:</strong> ${parsed.data.customerName}</p>
        <p><strong>Phone:</strong> ${parsed.data.phone}</p>
        <p><strong>Email:</strong> ${parsed.data.email}</p>
        <p><strong>Event Type:</strong> ${parsed.data.eventType}</p>
        <p><strong>Wedding Date:</strong> ${parsed.data.weddingDate}</p>
        <p><strong>Location:</strong> ${parsed.data.eventLocation}</p>
        <p><strong>Selected Package:</strong> ${parsed.data.selectedPackage}</p>
        <p><strong>Estimated Budget:</strong> ${parsed.data.estimatedBudget || 'Not specified'}</p>
        <p><strong>Additional Requirements:</strong> ${parsed.data.additionalRequirements || 'None'}</p>
        <p><strong>Message:</strong> ${parsed.data.message || 'None'}</p>
      `
    });

    res.status(201).json({
      message: 'Your booking enquiry has been received! Amol & team will contact you shortly.',
      booking
    });
  } catch (err) {
    next(err);
  }
});

// Admin: list & filter bookings
router.get('/', protectAdmin, async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (search && String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { customerName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { eventLocation: { $regex: q, $options: 'i' } },
        { selectedPackage: { $regex: q, $options: 'i' } }
      ];
    }
    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

// Admin: update booking status / notes
router.patch('/:id', protectAdmin, async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(['New Enquiry', 'Contacted', 'Confirmed', 'Completed', 'Cancelled']).optional(),
      adminNotes: z.string().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }
    const booking = await Booking.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    res.json({ booking });
  } catch (err) {
    next(err);
  }
});

// Admin: delete booking
router.delete('/:id', protectAdmin, async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    res.json({ message: 'Booking deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
