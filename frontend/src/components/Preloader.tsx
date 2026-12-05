import { AnimatePresence, motion } from 'framer-motion';
import { Aperture } from 'lucide-react';
import { useEffect, useState } from 'react';

export function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#171514] text-[#F8F5F0]"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col items-center gap-4 text-center px-6"
          >
            <motion.div
              animate={{ rotate: 180 }}
              transition={{ duration: 1.4, ease: 'easeInOut' }}
              className="p-3 rounded-full border border-[#B89B72]/50 text-[#B89B72]"
            >
              <Aperture className="w-7 h-7" />
            </motion.div>
            <div className="space-y-1.5">
              <p className="text-[11px] tracking-[0.35em] uppercase text-[#B89B72]">
                Luxury Wedding Cinema &amp; Stills
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl tracking-[0.18em] font-medium">
                WIDELENSBY AMOL
              </h1>
            </div>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              className="w-40 h-[1px] bg-gradient-to-r from-transparent via-[#B89B72] to-transparent origin-center mt-2"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
