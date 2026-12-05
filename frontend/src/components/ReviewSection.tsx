import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star, Upload } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { apiRequest } from '../lib/api';
import { SectionHeading } from './SectionHeading';

export function ReviewSection() {
  const { data, notify } = useSite();
  const reviews = data?.reviews || [];
  const averageRating = data?.reviewSummary?.averageRating || 5.0;
  const [slideIndex, setSlideIndex] = useState(0);

  // Feedback form state
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [weddingDate, setWeddingDate] = useState('');
  const [message, setMessage] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const activeReview = reviews[slideIndex % Math.max(reviews.length, 1)];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || message.trim().length < 10) {
      notify('Please fill in your name, email, and at least 10 characters in your review.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('customerName', customerName.trim());
      formData.append('email', email.trim());
      formData.append('rating', String(rating));
      formData.append('weddingDate', weddingDate.trim());
      formData.append('message', message.trim());
      if (photoFile) {
        formData.append('customerPhoto', photoFile);
      }

      const res = await apiRequest<{ message: string }>('/api/reviews', {
        method: 'POST',
        body: formData
      });
      notify(res.message, 'success');
      setSubmittedNotice(true);
      setCustomerName('');
      setEmail('');
      setRating(5);
      setWeddingDate('');
      setMessage('');
      setPhotoFile(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit feedback.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="testimonials" className="py-24 bg-[#F8F5F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Couple Words"
          title="Kind Words from Our Couples"
          subtitle="Every review below is verified and curated after our couples receive their final wedding galleries and cinema films."
        />

        {/* Average Rating Summary */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white border border-[#D8C8BC] shadow-sm">
            <div className="flex items-center gap-1 text-[#B89B72]">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="w-4 h-4 fill-[#B89B72]" />
              ))}
            </div>
            <span className="font-serif text-xl font-semibold text-[#171514]">
              {averageRating.toFixed(1)} / 5.0
            </span>
            <span className="text-xs text-[#6E6259]">
              ({reviews.length} Approved Client {reviews.length === 1 ? 'Review' : 'Reviews'})
            </span>
          </div>
        </div>

        {/* Featured Testimonial Slider */}
        {activeReview && (
          <div className="mt-12 max-w-4xl mx-auto">
            <div className="relative bg-white rounded-3xl p-8 sm:p-12 border border-[#D8C8BC]/70 shadow-luxury">
              <Quote className="w-10 h-10 text-[#B89B72]/35 mb-4" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeReview._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-6"
                >
                  <p className="font-serif text-xl sm:text-2xl lg:text-3xl leading-relaxed text-[#171514] italic">
                    “{activeReview.message}”
                  </p>
                  <div className="flex items-center justify-between flex-wrap gap-4 pt-2 border-t border-[#F8F5F0]">
                    <div className="flex items-center gap-4">
                      {activeReview.customerPhoto ? (
                        <img
                          src={activeReview.customerPhoto}
                          alt={activeReview.customerName}
                          className="w-14 h-14 rounded-full object-cover border-2 border-[#B89B72]"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-[#D8C8BC]/40 flex items-center justify-center font-serif text-xl text-[#171514]">
                          {activeReview.customerName.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h4 className="font-serif text-xl font-semibold text-[#171514]">
                          {activeReview.customerName}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-[#6E6259]">
                          <div className="flex text-[#B89B72]">
                            {Array.from({ length: activeReview.rating }).map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-[#B89B72]" />
                            ))}
                          </div>
                          {activeReview.weddingDate && <span>• {activeReview.weddingDate}</span>}
                          {activeReview.eventLocation && <span>• {activeReview.eventLocation}</span>}
                        </div>
                      </div>
                    </div>

                    {reviews.length > 1 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Previous testimonial"
                          onClick={() =>
                            setSlideIndex((prev) => (prev - 1 + reviews.length) % reviews.length)
                          }
                          className="p-2.5 rounded-full border border-[#D8C8BC] hover:border-[#171514] transition-colors"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next testimonial"
                          onClick={() => setSlideIndex((prev) => (prev + 1) % reviews.length)}
                          className="p-2.5 rounded-full border border-[#D8C8BC] hover:border-[#171514] transition-colors"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Approved Testimonials Grid + Submit Review Form */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="p-6 rounded-2xl bg-white border border-[#D8C8BC]/60 shadow-sm hover:border-[#B89B72] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#B89B72]">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#B89B72]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#2A2522] leading-relaxed">“{review.message}”</p>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-[#F8F5F0]">
                  {review.customerPhoto ? (
                    <img
                      src={review.customerPhoto}
                      alt={review.customerName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#D8C8BC]/40 flex items-center justify-center font-serif text-base">
                      {review.customerName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="font-serif text-base font-semibold text-[#171514]">
                      {review.customerName}
                    </p>
                    {review.weddingDate && (
                      <p className="text-[11px] text-[#6E6259]">{review.weddingDate}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Share Experience Form */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-7 sm:p-8 border border-[#D8C8BC] shadow-sm">
            <h3 className="font-serif text-2xl sm:text-3xl text-[#171514]">Share Your Experience</h3>
            <p className="text-xs text-[#6E6259] mt-1.5 leading-relaxed">
              Celebrated with WIDELENSBY AMOL? Leave a review below. All reviews are reviewed by our
              studio before publishing.
            </p>

            {submittedNotice ? (
              <div className="mt-6 p-5 rounded-2xl bg-[#F8F5F0] border border-[#B89B72]/50 text-sm text-[#171514] space-y-3">
                <p className="font-medium">
                  Thank you! Your testimonial has been saved and is awaiting studio approval.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedNotice(false)}
                  className="text-xs uppercase tracking-wider font-semibold text-[#B89B72] underline"
                >
                  Write another review
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1">
                    Your Name *
                  </label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Aditi & Kunal"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1">
                      Wedding Date (Optional)
                    </label>
                    <input
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      placeholder="e.g., Dec 2025"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                    Star Rating *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating
                              ? 'fill-[#B89B72] text-[#B89B72]'
                              : 'text-[#D8C8BC]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1">
                    Your Review *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your thoughts on our photography, team, and final delivery..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1">
                    Couple Photo (Optional)
                  </label>
                  <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#B89B72]/70 bg-[#F8F5F0] text-xs text-[#574E47] cursor-pointer hover:bg-[#D8C8BC]/25 transition-colors">
                    <Upload className="w-4 h-4 text-[#B89B72]" />
                    <span>{photoFile ? photoFile.name : 'Upload a favorite photo (JPG / PNG)'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-[#171514] text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#B89B72] transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Submitting Review...' : 'Submit Feedback'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
