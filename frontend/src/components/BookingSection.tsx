import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarHeart, CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useSite } from '../context/SiteContext';
import { apiRequest, buildWhatsAppLink } from '../lib/api';
import { SectionHeading } from './SectionHeading';

const bookingFormSchema = z.object({
  customerName: z.string().min(2, 'Please enter your full name'),
  phone: z.string().min(8, 'Please enter a valid phone / WhatsApp number'),
  email: z.string().email('Please enter a valid email address'),
  eventType: z.string().min(2, 'Please select an event type'),
  weddingDate: z.string().min(4, 'Please choose your wedding or shoot date'),
  eventLocation: z.string().min(2, 'Please enter your wedding city / venue'),
  selectedPackage: z.string().min(2, 'Please choose a package'),
  estimatedBudget: z.string().optional(),
  additionalRequirements: z.string().optional(),
  message: z.string().optional(),
  clientPrivacyAccepted: z.boolean().refine((val) => val === true, {
    message: 'Please accept the booking & client privacy terms to continue'
  }),
  allowPromoShowcase: z.boolean().default(true)
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export function BookingSection() {
  const { data, notify, selectedPackageForBooking } = useSite();
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    date: string;
    pkg: string;
  } | null>(null);

  const packages = data?.packages || [];
  const whatsappNumber = data?.settings?.contact?.whatsappNumber || '919284172916';

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      eventType: 'Wedding Photography & Cinematography',
      selectedPackage: selectedPackageForBooking || 'Gold Package',
      estimatedBudget: '₹75,000 – ₹1,25,000',
      clientPrivacyAccepted: true,
      allowPromoShowcase: true
    }
  });

  useEffect(() => {
    if (selectedPackageForBooking) {
      setValue('selectedPackage', selectedPackageForBooking);
    }
  }, [selectedPackageForBooking, setValue]);

  const currentValues = watch();

  const onSubmit = async (values: BookingFormValues) => {
    try {
      await apiRequest('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(values)
      });
      setSubmittedRecord({
        name: values.customerName,
        date: values.weddingDate,
        pkg: values.selectedPackage
      });
      notify('Booking enquiry saved! Our team will contact you shortly.', 'success');
      reset({
        eventType: 'Wedding Photography & Cinematography',
        selectedPackage: values.selectedPackage,
        clientPrivacyAccepted: true,
        allowPromoShowcase: true
      });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit booking enquiry.', 'error');
    }
  };

  const whatsappUrl = buildWhatsAppLink(
    whatsappNumber,
    `Hello WIDELENSBY AMOL! I would like to book dates.\nName: ${currentValues.customerName || 'Couple'}\nEvent: ${currentValues.eventType || 'Wedding'}\nDate: ${currentValues.weddingDate || 'TBD'}\nLocation: ${currentValues.eventLocation || 'TBD'}\nPackage: ${currentValues.selectedPackage || 'Gold Package'}`
  );

  return (
    <section id="booking" className="py-24 bg-[#171514] text-[#F8F5F0] relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_top_right,_#B89B72,_transparent_55%)]" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          eyebrow="Reserve Your Dates"
          title="Book Your Wedding Date"
          subtitle="Share your celebration details below. Our team accepts a curated number of weddings each season to guarantee deeply personal storytelling."
          light
        />

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Editorial Summary */}
          <div className="lg:col-span-4 space-y-6 bg-white/5 border border-white/10 rounded-3xl p-7 backdrop-blur-sm">
            <div className="inline-flex items-center gap-2 text-[#B89B72] text-xs uppercase tracking-[0.2em] font-semibold">
              <CalendarHeart className="w-4 h-4" />
              <span>Seamless Booking Process</span>
            </div>
            <h3 className="font-serif text-3xl leading-snug">
              Let’s Craft Your Visual Heirloom
            </h3>
            <ul className="space-y-4 text-sm text-[#D8C8BC]/90">
              <li className="flex gap-3">
                <span className="font-serif text-xl text-[#B89B72]">01</span>
                <span>Submit your dates, venue, and preferred package for instant availability check.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-serif text-xl text-[#B89B72]">02</span>
                <span>Schedule a consultation call with Amol to align on rituals and visual mood.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-serif text-xl text-[#B89B72]">03</span>
                <span>Lock your dates with a 50% advance; remaining 50% is payable on the shoot day.</span>
              </li>
            </ul>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <p className="text-xs text-[#D8C8BC]/70">Prefer instant chat?</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#25D366] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:opacity-95 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Book Directly on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Booking Form */}
          <div className="lg:col-span-8 bg-[#F8F5F0] text-[#171514] rounded-3xl p-6 sm:p-10 shadow-luxury">
            {submittedRecord ? (
              <div className="py-10 text-center space-y-5">
                <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="font-serif text-3xl sm:text-4xl">Enquiry Confirmed!</h3>
                <p className="text-sm sm:text-base text-[#6E6259] max-w-lg mx-auto leading-relaxed">
                  Thank you, <strong className="text-[#171514]">{submittedRecord.name}</strong>. We have
                  received your request for <strong className="text-[#171514]">{submittedRecord.pkg}</strong> on{' '}
                  <strong className="text-[#171514]">{submittedRecord.date}</strong>. Amol &amp; team will
                  reach out shortly.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="px-6 py-3 rounded-full bg-[#171514] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#B89B72] transition-colors"
                  >
                    Submit Another Enquiry
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-full border border-[#171514] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#171514] hover:text-white transition-colors"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                      Customer Name *
                    </label>
                    <input
                      {...register('customerName')}
                      placeholder="e.g., Aarav & Meera"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-red-600">{errors.customerName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      {...register('phone')}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                      Event Type *
                    </label>
                    <select
                      {...register('eventType')}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    >
                      <option value="Wedding Photography & Cinematography">
                        Wedding Photography &amp; Cinematography
                      </option>
                      <option value="Pre-Wedding Shoot">Pre-Wedding Shoot</option>
                      <option value="Engagement Ceremony">Engagement Ceremony</option>
                      <option value="Haldi & Mehendi Coverage">Haldi &amp; Mehendi Coverage</option>
                      <option value="Destination Wedding">Destination Wedding</option>
                      <option value="Birthday / Private Event">Birthday / Private Event</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                      Wedding / Event Date *
                    </label>
                    <input
                      type="date"
                      {...register('weddingDate')}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    />
                    {errors.weddingDate && (
                      <p className="mt-1 text-xs text-red-600">{errors.weddingDate.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                      Event Location / Venue *
                    </label>
                    <input
                      {...register('eventLocation')}
                      placeholder="City & Venue Name"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    />
                    {errors.eventLocation && (
                      <p className="mt-1 text-xs text-red-600">{errors.eventLocation.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                      Selected Package *
                    </label>
                    <select
                      {...register('selectedPackage')}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    >
                      {packages.map((p) => (
                        <option key={p._id} value={p.name}>
                          {p.name} ({p.priceFormatted})
                        </option>
                      ))}
                      <option value="Custom Package">Custom Package</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                      Estimated Budget
                    </label>
                    <select
                      {...register('estimatedBudget')}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                    >
                      <option value="₹50,000 – ₹75,000">₹50,000 – ₹75,000</option>
                      <option value="₹75,000 – ₹1,25,000">₹75,000 – ₹1,25,000</option>
                      <option value="₹1,25,000 – ₹2,00,000">₹1,25,000 – ₹2,00,000</option>
                      <option value="₹2,00,000+ (Destination / Custom)">
                        ₹2,00,000+ (Destination / Custom)
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                    Additional Requirements (Drone, Extra Days, Pre-Wedding, etc.)
                  </label>
                  <input
                    {...register('additionalRequirements')}
                    placeholder="e.g., 2-day coverage with drone and same-day reel"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                    Tell Us About Your Wedding Story
                  </label>
                  <textarea
                    rows={3}
                    {...register('message')}
                    placeholder="Share your venue vibe, ceremony schedule, or any inspiration..."
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                  />
                </div>

                {/* Privacy & Client Image Consent */}
                <div className="space-y-2.5 pt-1 text-xs text-[#574E47]">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('allowPromoShowcase')}
                      className="mt-0.5 accent-[#B89B72]"
                    />
                    <span>
                      I consent to WIDELENSBY AMOL showcasing selected highlights from our wedding on
                      social media &amp; portfolio (you may opt out anytime for complete privacy).
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('clientPrivacyAccepted')}
                      className="mt-0.5 accent-[#B89B72]"
                    />
                    <span>
                      I agree to the{' '}
                      <a href="#terms" className="underline text-[#171514] font-medium">
                        Booking &amp; Privacy Terms
                      </a>{' '}
                      (50% advance booking policy). *
                    </span>
                  </label>
                  {errors.clientPrivacyAccepted && (
                    <p className="text-xs text-red-600">{errors.clientPrivacyAccepted.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-full bg-[#171514] text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#B89B72] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 shadow-luxury"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting Enquiry...' : 'Submit Booking Enquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
