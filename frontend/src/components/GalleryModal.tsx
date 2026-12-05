import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Share2,
  X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { apiRequest } from '../lib/api';
import { GalleryPhoto } from '../types';

interface GalleryModalProps {
  items: GalleryPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (idx: number) => void;
}

export function GalleryModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex
}: GalleryModalProps) {
  const { notify } = useSite();
  const [slideshow, setSlideshow] = useState(false);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) {
      setSlideshow(false);
      return;
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length, onChangeIndex, onClose]);

  useEffect(() => {
    if (!slideshow || activeIndex === null || items.length <= 1) return;
    const timer = setInterval(() => {
      onChangeIndex((activeIndex + 1) % items.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [slideshow, activeIndex, items.length, onChangeIndex]);

  const handleShare = async () => {
    if (!activeItem) return;
    const shareUrl = `${window.location.origin}/#portfolio`;
    try {
      await apiRequest(`/api/public/gallery/${activeItem._id}/share`, { method: 'POST' });
    } catch {
      // Non-blocking analytics call
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${activeItem.title} — WIDELENSBY AMOL`,
          text: activeItem.description || 'Captured by WIDELENSBY AMOL Wedding Photography',
          url: shareUrl
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    await navigator.clipboard.writeText(`${activeItem.title} — ${shareUrl}`);
    notify('Gallery link copied to clipboard for sharing!', 'success');
  };

  return (
    <AnimatePresence>
      {activeItem && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-[#171514]/96 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
        >
          {/* Top Controls */}
          <div className="flex items-center justify-between text-[#F8F5F0] max-w-7xl w-full mx-auto">
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#B89B72]">
                {activeItem.category} • {activeIndex + 1} / {items.length}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl">{activeItem.title}</h3>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {activeItem.mediaType === 'photo' && items.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSlideshow((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs border transition-colors ${
                    slideshow
                      ? 'bg-[#B89B72] border-[#B89B72] text-white'
                      : 'border-white/25 text-white hover:border-[#B89B72]'
                  }`}
                >
                  {slideshow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{slideshow ? 'Pause Slideshow' : 'Slideshow'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs border border-white/25 text-white hover:border-[#B89B72] transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Share</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close lightbox"
                className="p-2.5 rounded-full border border-white/25 text-white hover:bg-white hover:text-[#171514] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Media Stage */}
          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            {items.length > 1 && (
              <button
                type="button"
                aria-label="Previous media"
                onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                className="absolute left-1 sm:left-4 z-10 p-3 rounded-full bg-[#171514]/70 border border-white/20 text-white hover:bg-[#B89B72] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <motion.div
              key={activeItem._id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="max-h-[72vh] max-w-5xl w-full flex items-center justify-center"
            >
              {activeItem.mediaType === 'video' ? (
                <video
                  src={activeItem.url}
                  poster={activeItem.thumbnailUrl || '/images/hero-wedding.jpg'}
                  controls
                  autoPlay
                  className="max-h-[72vh] max-w-full rounded-xl shadow-2xl border border-white/10 bg-black"
                />
              ) : (
                <img
                  src={activeItem.url}
                  alt={activeItem.title}
                  className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-2xl"
                />
              )}
            </motion.div>

            {items.length > 1 && (
              <button
                type="button"
                aria-label="Next media"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                className="absolute right-1 sm:right-4 z-10 p-3 rounded-full bg-[#171514]/70 border border-white/20 text-white hover:bg-[#B89B72] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Bottom Caption */}
          <div className="text-center max-w-2xl mx-auto text-[#D8C8BC] text-xs sm:text-sm">
            {activeItem.description}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
