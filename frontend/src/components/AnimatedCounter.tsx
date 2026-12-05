import { useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  label: string;
}

export function AnimatedCounter({ value, suffix = '+', label }: AnimatedCounterProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1300;
    const startTime = performance.now();

    const frame = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(eased * value);
      setDisplay(start);
      if (progress < 1) requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  }, [inView, value]);

  return (
    <div
      ref={ref}
      className="p-6 rounded-2xl bg-white/80 backdrop-blur-sm border border-[#D8C8BC]/60 text-center shadow-sm hover:border-[#B89B72] transition-colors"
    >
      <div className="font-serif text-4xl sm:text-5xl font-semibold text-[#171514]">
        {display}
        <span className="text-[#B89B72]">{suffix}</span>
      </div>
      <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[#6E6259] font-medium">
        {label}
      </p>
    </div>
  );
}
