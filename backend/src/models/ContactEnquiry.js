const mongoose = require('mongoose');

const contactEnquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    subject: { type: String, default: 'General Photography Enquiry', trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['new', 'replied', 'archived'], default: 'new' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContactEnquiry', contactEnquirySchema, 'ContactEnquiries');
