import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, MessageCircle, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { buildWhatsAppLink } from '../lib/api';

const COOKIE_KEY = 'widelensby_amol_cookie_consent';

export function FloatingActions() {
  const { data } = useSite();
  const [showTop, setShowTop] = useState(false);
  const [showCookie, setShowCookie] = useState(false);

  useEffect(() => {
    const consented = localStorage.getItem(COOKIE_KEY);
    if (!consented) {
      const t = setTimeout(() => setShowCookie(true), 2200);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 550);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const acceptCookies = () => {
    localStorage.setItem(COOKIE_KEY, 'accepted');
    setShowCookie(false);
  };

  const whatsappNumber = data?.settings?.contact?.whatsappNumber || '919284172916';
  const waUrl = buildWhatsAppLink(
    whatsappNumber,
    'Hello WIDELENSBY AMOL! I would love to enquire about your wedding photography & cinematography packages.'
  );

  return (
    <>
      {/* Floating WhatsApp & Back-to-Top Buttons */}
      <div className="fixed bottom-6 right-5 z-40 flex flex-col items-end gap-3">
        <AnimatePresence>
          {showTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="p-3 rounded-full bg-[#171514] text-[#F8F5F0] border border-[#B89B72]/50 shadow-luxury hover:bg-[#B89B72] transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="group flex items-center gap-2.5 pl-4 pr-4 py-3 rounded-full bg-[#25D366] text-white shadow-luxury hover:scale-105 transition-transform"
        >
          <MessageCircle className="w-5 h-5 fill-white/20" />
          <span className="hidden sm:inline text-xs font-semibold tracking-wide">WhatsApp Us</span>
        </a>
      </div>

      {/* Cookie / Client Privacy Notice */}
      <AnimatePresence>
        {showCookie && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-5 left-5 z-40 max-w-sm p-4 rounded-2xl bg-[#171514]/95 text-[#F8F5F0] border border-[#B89B72]/40 shadow-luxury backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#B89B72] shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="text-xs leading-relaxed text-[#D8C8BC]">
                  We use essential cookies to keep your booking experience seamless and respect
                  client image privacy under our studio consent policy.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={acceptCookies}
                    className="px-4 py-1.5 rounded-full bg-[#B89B72] text-white text-[11px] font-semibold uppercase tracking-wider hover:bg-white hover:text-[#171514] transition-colors"
                  >
                    Accept
                  </button>
                  <a
                    href="#terms"
                    onClick={() => setShowCookie(false)}
                    className="text-[11px] text-[#D8C8BC] underline underline-offset-2 hover:text-white"
                  >
                    Privacy &amp; Terms
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
