import { Instagram, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { apiRequest, buildWhatsAppLink } from '../lib/api';
import { SectionHeading } from './SectionHeading';

export function ContactSection() {
  const { data, notify } = useSite();
  const contact = data?.settings?.contact;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Wedding Photography Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const whatsappUrl = buildWhatsAppLink(
    contact?.whatsappNumber || '919284172916',
    'Hello WIDELENSBY AMOL! I would like to connect regarding photography and cinematography services.'
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact/enquiry', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message })
      });
      notify(res.message, 'success');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to send enquiry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-[#F8F5F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Get in Touch"
          title="Let’s Talk About Your Big Day"
          subtitle="Reach out directly via call, WhatsApp, Instagram, or drop us a message below. We respond promptly to every couple."
        />

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Studio Info + Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-8 rounded-3xl bg-[#171514] text-[#F8F5F0] space-y-6 shadow-luxury">
              <div>
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#B89B72]">
                  Studio Headquarters
                </p>
                <h3 className="font-serif text-3xl mt-1">
                  {contact?.businessName || 'WIDELENSBY AMOL'}
                </h3>
              </div>

              <div className="space-y-4 text-sm text-[#D8C8BC]">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#B89B72] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/60">Phone / WhatsApp</p>
                    <p className="text-base text-white font-medium">
                      {contact?.phoneDisplay || '+91 92841 72916'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Instagram className="w-4 h-4 text-[#B89B72] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/60">Instagram</p>
                    <p className="text-base text-white font-medium">
                      {contact?.instagramHandle || '@widelensby_amol'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B89B72] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/60">Location</p>
                    <p className="text-sm text-white/90">
                      {contact?.location || 'Pune & Mumbai, Maharashtra, India (Available Worldwide)'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <a
                  href={`tel:${contact?.phoneRaw || '+919284172916'}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#B89B72] text-white text-xs font-semibold hover:bg-white hover:text-[#171514] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Now</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-[#25D366] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={contact?.instagramUrl || 'https://www.instagram.com/widelensby_amol/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full border border-white/25 text-white text-xs font-semibold hover:bg-white hover:text-[#171514] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Instagram</span>
                </a>
              </div>
            </div>

            {/* Embedded Configurable Google Map */}
            <div className="rounded-3xl overflow-hidden border border-[#D8C8BC] h-64 shadow-sm bg-white">
              <iframe
                title="WIDELENSBY AMOL Studio Location"
                src={
                  contact?.mapEmbedUrl ||
                  'https://www.google.com/maps?q=Pune,+Maharashtra,+India&output=embed'
                }
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-[#D8C8BC] shadow-sm">
            <h3 className="font-serif text-3xl text-[#171514]">Send a Direct Enquiry</h3>
            <p className="text-sm text-[#6E6259] mt-1">
              Have a question about custom multi-day coverage, destination travel, or commercial shoots?
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-4 py-3 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-4 py-3 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                    Subject
                  </label>
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-[#574E47] mb-1.5">
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can WIDELENSBY AMOL capture your celebration?"
                  className="w-full px-4 py-3 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#171514] text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#B89B72] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Send Enquiry'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
