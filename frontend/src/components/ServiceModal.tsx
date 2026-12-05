import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { PhotographyService } from '../types';

interface ServiceModalProps {
  service: PhotographyService | null;
  onClose: () => void;
  onEnquire: (serviceTitle: string) => void;
}

export function ServiceModal({ service, onClose, onEnquire }: ServiceModalProps) {
  return (
    <AnimatePresence>
      {service && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-[#171514]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F8F5F0] text-[#171514] rounded-3xl max-w-2xl w-full overflow-hidden shadow-luxury border border-[#D8C8BC]"
          >
            <div className="relative h-60 overflow-hidden">
              <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171514]/85 to-transparent" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close service details"
                className="absolute top-4 right-4 p-2 rounded-full bg-[#171514]/65 text-white hover:bg-[#B89B72] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-5 left-6 right-6 text-white">
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#B89B72]">
                  {service.startingFrom}
                </span>
                <h3 className="font-serif text-3xl mt-0.5">{service.title}</h3>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <p className="text-sm sm:text-base leading-relaxed text-[#2A2522]">
                {service.fullDescription}
              </p>

              {service.deliverables && service.deliverables.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs uppercase tracking-[0.2em] text-[#B89B72] font-semibold">
                    Key Deliverables
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {service.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-[#171514]">
                        <span className="p-1 rounded-full bg-[#B89B72]/15 text-[#B89B72]">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-[#D8C8BC] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full border border-[#D8C8BC] text-xs uppercase tracking-wider font-medium hover:border-[#171514] transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEnquire(service.title);
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#B89B72] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#171514] transition-colors"
                >
                  Enquire About Service
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
