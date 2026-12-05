import { AnimatePresence, motion } from 'framer-motion';
import { Aperture, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Services', href: '#services' },
  { label: 'Packages', href: '#packages' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Contact', href: '#contact' }
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (window.location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    }
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-[#F8F5F0]/95 backdrop-blur-md border-b border-[#D8C8BC]/60 py-3.5 shadow-sm'
            : 'bg-gradient-to-b from-[#171514]/80 via-[#171514]/40 to-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left Brand Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#home');
            }}
            className="flex items-center gap-2.5 group"
          >
            <span
              className={`p-2 rounded-full border transition-colors ${
                scrolled
                  ? 'border-[#B89B72]/60 text-[#B89B72] bg-white'
                  : 'border-[#B89B72]/70 text-[#B89B72] bg-[#171514]/40'
              }`}
            >
              <Aperture className="w-4 h-4 group-hover:rotate-45 transition-transform duration-500" />
            </span>
            <div className="leading-none">
              <span
                className={`block font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] ${
                  scrolled ? 'text-[#171514]' : 'text-white'
                }`}
              >
                WIDELENSBY AMOL
              </span>
              <span
                className={`block text-[9px] uppercase tracking-[0.28em] mt-0.5 ${
                  scrolled ? 'text-[#B89B72]' : 'text-[#D8C8BC]'
                }`}
              >
                Photography &amp; Cinema
              </span>
            </div>
          </a>

          {/* Center Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className={`text-xs uppercase tracking-[0.16em] font-medium transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1px] after:bg-[#B89B72] hover:after:w-full after:transition-all after:duration-300 ${
                  scrolled
                    ? 'text-[#171514]/85 hover:text-[#B89B72]'
                    : 'text-white/90 hover:text-[#B89B72]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right CTA + Mobile Toggle */}
          <div className="flex items-center gap-3">
            <a
              href="#booking"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#booking');
              }}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-semibold bg-[#B89B72] text-white hover:bg-[#171514] transition-colors shadow-gold"
            >
              Book Now
            </a>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`lg:hidden p-2.5 rounded-full border transition-colors ${
                scrolled
                  ? 'border-[#D8C8BC] text-[#171514] bg-white'
                  : 'border-white/30 text-white bg-[#171514]/40'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-[#171514]/98 backdrop-blur-xl text-[#F8F5F0] pt-24 pb-10 px-6 flex flex-col justify-between lg:hidden overflow-y-auto"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((item, idx) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className="font-serif text-3xl py-2 border-b border-white/10 hover:text-[#B89B72] transition-colors"
                >
                  {item.label}
                </motion.a>
              ))}
            </div>

            <div className="pt-8 space-y-4">
              <button
                type="button"
                onClick={() => handleNavClick('#booking')}
                className="w-full py-3.5 rounded-full bg-[#B89B72] text-white text-xs uppercase tracking-[0.2em] font-semibold"
              >
                Book Your Wedding Date
              </button>
              <p className="text-center text-xs text-[#D8C8BC]/70 tracking-wider">
                WIDELENSBY AMOL • +91 92841 72916
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
