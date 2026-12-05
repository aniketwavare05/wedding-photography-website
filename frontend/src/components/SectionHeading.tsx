import { motion } from 'framer-motion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  light?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  light = false
}: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : 'text-left'} space-y-3.5`}
    >
      <div
        className={`inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] font-medium ${
          light ? 'text-[#D8C8BC]' : 'text-[#B89B72]'
        }`}
      >
        <span className="w-6 h-[1px] bg-[#B89B72]" />
        <span>{eyebrow}</span>
        <span className="w-6 h-[1px] bg-[#B89B72]" />
      </div>
      <h2
        className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.12] ${
          light ? 'text-[#F8F5F0]' : 'text-[#171514]'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`text-sm sm:text-base leading-relaxed ${
            light ? 'text-[#D8C8BC]/90' : 'text-[#6E6259]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
