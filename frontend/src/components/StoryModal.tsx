import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, MapPin, X } from 'lucide-react';
import { WeddingStory } from '../types';

interface StoryModalProps {
  story: WeddingStory | null;
  onClose: () => void;
  onBookSimilar: () => void;
}

export function StoryModal({ story, onClose, onBookSimilar }: StoryModalProps) {
  return (
    <AnimatePresence>
      {story && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-[#171514]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F8F5F0] text-[#171514] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-luxury border border-[#D8C8BC]"
          >
            <div className="relative h-64 sm:h-80 overflow-hidden">
              <img
                src={story.coverImage}
                alt={story.coupleNames}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171514]/90 via-[#171514]/25 to-transparent" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close wedding story"
                className="absolute top-4 right-4 p-2.5 rounded-full bg-[#171514]/65 text-white hover:bg-[#B89B72] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#B89B72] font-semibold">
                  {story.category}
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl mt-1">{story.coupleNames}</h3>
                <div className="flex flex-wrap items-center gap-5 text-xs text-[#D8C8BC] mt-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#B89B72]" />
                    {story.weddingDate}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B89B72]" />
                    {story.location}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-10 space-y-8">
              <p className="text-base sm:text-lg leading-relaxed text-[#2A2522]">
                {story.description}
              </p>

              {story.highlightVideoUrl && (
                <div className="space-y-3">
                  <h4 className="font-serif text-2xl">Wedding Highlight Film</h4>
                  <video
                    src={story.highlightVideoUrl}
                    poster={story.coverImage}
                    controls
                    className="w-full rounded-2xl border border-[#D8C8BC] bg-black max-h-[380px]"
                  />
                </div>
              )}

              {story.galleryImages && story.galleryImages.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-serif text-2xl">Captured Moments</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {story.galleryImages.map((img, i) => (
                      <div key={i} className="overflow-hidden rounded-2xl border border-[#D8C8BC]/60">
                        <img
                          src={img}
                          alt={`${story.coupleNames} moment ${i + 1}`}
                          loading="lazy"
                          className="w-full h-64 object-cover hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#D8C8BC] flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-[#6E6259]">
                  Dreaming of timeless storytelling like {story.coupleNames}?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookSimilar();
                  }}
                  className="px-7 py-3 rounded-full bg-[#171514] text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#B89B72] transition-colors"
                >
                  Check Availability
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
