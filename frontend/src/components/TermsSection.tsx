import { motion } from 'framer-motion';
import { FileCheck2 } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SectionHeading } from './SectionHeading';

export function TermsSection() {
  const { data } = useSite();
  const sections = data?.settings?.termsAndConditions || [];

  return (
    <section id="terms" className="py-24 bg-[#EFE9E0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Studio Policies"
          title="Terms & Conditions"
          subtitle="Clear, transparent studio guidelines to ensure a smooth and joyful collaboration from booking to final film delivery."
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((section, idx) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.08 }}
              className="p-7 rounded-3xl bg-[#F8F5F0] border border-[#D8C8BC] shadow-sm space-y-4"
            >
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-full bg-[#B89B72]/15 text-[#B89B72]">
                  <FileCheck2 className="w-5 h-5" />
                </span>
                <h3 className="font-serif text-2xl text-[#171514]">{section.title}</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-[#574E47]">
                {section.points.map((point, pIdx) => (
                  <li key={pIdx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B89B72] mt-2 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
