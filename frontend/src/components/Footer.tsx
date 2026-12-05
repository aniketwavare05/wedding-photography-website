import { Aperture, ArrowRight, Instagram, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { apiRequest } from '../lib/api';

export function Footer() {
  const { data, notify } = useSite();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const contact = data?.settings?.contact;

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() })
      });
      notify(res.message, 'success');
      setEmail('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Subscription failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#171514] text-[#F8F5F0] border-t border-[#B89B72]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-full border border-[#B89B72]/50 text-[#B89B72]">
                <Aperture className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-serif text-2xl tracking-[0.14em] font-semibold">
                  {data?.settings?.brandName || 'WIDELENSBY AMOL'}
                </h3>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#B89B72]">
                  Capturing Love, Creating Timeless Memories
                </p>
              </div>
            </div>
            <p className="text-sm text-[#D8C8BC]/80 leading-relaxed">
              Luxury wedding photography, candid storytelling, and 4K cinema films crafted with heart
              for couples celebrating across India and destinations worldwide.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={contact?.instagramUrl || 'https://www.instagram.com/widelensby_amol/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#B89B72]/40 text-xs text-[#F8F5F0] hover:bg-[#B89B72] hover:border-[#B89B72] transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>{contact?.instagramHandle || '@widelensby_amol'}</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs uppercase tracking-[0.22em] text-[#B89B72] font-semibold">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D8C8BC]/85">
              <li><a href="#about" className="hover:text-[#B89B72] transition-colors">About Us</a></li>
              <li><a href="#portfolio" className="hover:text-[#B89B72] transition-colors">Portfolio</a></li>
              <li><a href="#stories" className="hover:text-[#B89B72] transition-colors">Wedding Stories</a></li>
              <li><a href="#services" className="hover:text-[#B89B72] transition-colors">Services</a></li>
              <li><a href="#packages" className="hover:text-[#B89B72] transition-colors">Packages</a></li>
              <li><a href="#terms" className="hover:text-[#B89B72] transition-colors">Terms &amp; Conditions</a></li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs uppercase tracking-[0.22em] text-[#B89B72] font-semibold">
              Studio Contact
            </h4>
            <ul className="space-y-3 text-sm text-[#D8C8BC]/85">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#B89B72] mt-0.5 shrink-0" />
                <a href={`tel:${contact?.phoneRaw || '+919284172916'}`} className="hover:text-white">
                  {contact?.phoneDisplay || '+91 92841 72916'}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#B89B72] mt-0.5 shrink-0" />
                <a href={`mailto:${contact?.email || 'widelensbyamol@gmail.com'}`} className="hover:text-white">
                  {contact?.email || 'widelensbyamol@gmail.com'}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B89B72] mt-0.5 shrink-0" />
                <span>{contact?.location || 'Pune & Mumbai, Maharashtra, India'}</span>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs uppercase tracking-[0.22em] text-[#B89B72] font-semibold">
              Bridal Journal &amp; Offers
            </h4>
            <p className="text-sm text-[#D8C8BC]/80 leading-relaxed">
              Receive seasonal wedding guides, pre-wedding location ideas, and early date availability.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-center gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="w-full px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-sm text-white placeholder:text-[#D8C8BC]/50 focus:outline-none focus:border-[#B89B72]"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to newsletter"
                className="p-2.5 rounded-full bg-[#B89B72] text-white hover:bg-[#D8C8BC] hover:text-[#171514] transition-colors shrink-0 disabled:opacity-50"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <a
              href="/api/public/brochure.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs text-[#B89B72] underline underline-offset-4 hover:text-white transition-colors pt-1"
            >
              Download Package Brochure (PDF)
            </a>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D8C8BC]/65">
          <p>
            &copy; {new Date().getFullYear()} WIDELENSBY AMOL. All rights reserved. Crafted with elegance.
          </p>
          <div className="flex items-center gap-6">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 hover:text-[#B89B72] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
