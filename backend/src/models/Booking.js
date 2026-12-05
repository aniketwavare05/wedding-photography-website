const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    eventType: { type: String, required: true, trim: true },
    weddingDate: { type: String, required: true, trim: true },
    eventLocation: { type: String, required: true, trim: true },
    selectedPackage: { type: String, required: true, trim: true },
    estimatedBudget: { type: String, default: '' },
    additionalRequirements: { type: String, default: '' },
    message: { type: String, default: '' },
    clientPrivacyAccepted: { type: Boolean, default: true },
    allowPromoShowcase: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['New Enquiry', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'New Enquiry'
    },
    adminNotes: { type: String, default: '' }
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema, 'Bookings');
