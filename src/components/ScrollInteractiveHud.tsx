import React, { useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { ArrowUp, Compass, Layers, MapPin, Mouse, Sparkles, Wrench } from 'lucide-react';
import { Language } from '../types/catalog';

interface ScrollInteractiveHudProps {
  lang: Language;
  activePage: string;
}

export const ScrollInteractiveHud: React.FC<ScrollInteractiveHudProps> = ({
  lang,
  activePage,
}) => {
  const isAr = lang === 'ar';
  const { scrollYProgress } = useScroll();
  const [scrollPct, setScrollPct] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setScrollPct(Math.round(Math.max(0, Math.min(1, latest)) * 100));
  });

  const homeSections = [
    {
      id: 'top',
      labelAr: 'الواجهة الهندسية',
      labelEn: 'Hero Monogram',
      icon: Sparkles,
    },
    {
      id: 'interactive-scroll-anatomy',
      labelAr: 'التشريح التفاعلي بالسكرول',
      labelEn: 'Scroll Anatomy',
      icon: Layers,
    },
    {
      id: 'signature-hardware',
      labelAr: 'مختارات القمة',
      labelEn: 'Signature Tools',
      icon: Wrench,
    },
    {
      id: 'home-interactive-map',
      labelAr: 'خريطة الفروع التفاعلية',
      labelEn: 'Branches Map',
      icon: MapPin,
    },
    {
      id: 'marketing-posts',
      labelAr: 'المنشورات التسويقية',
      labelEn: 'Spotlights',
      icon: Compass,
    },
  ];

  const scrollToElement = (elementId: string) => {
    if (elementId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      data-testid="scroll-section-hud"
      className="fixed bottom-6 start-6 z-40 hidden xl:flex flex-col items-center gap-2.5 bg-[#18181B]/95 backdrop-blur-md text-[#FAF9F5] border border-[#00838B]/45 rounded-2xl p-2.5 shadow-2xl"
      aria-label={isAr ? 'مؤشر التمرير والتنقل السريع' : 'Scroll Progress & Quick Section Navigator'}
    >
      {/* Animated Mouse Scroll Wheel Badge + Live Percentage */}
      <div className="flex flex-col items-center gap-1 px-1.5 py-1 border-b border-white/10 w-full">
        <Mouse className="w-4 h-4 text-[#00838B]" />
        <span
          data-testid="scroll-hud-percentage"
          className="text-[10px] font-mono-tabular font-bold text-[#00838B]"
        >
          {scrollPct}%
        </span>
      </div>

      {/* Interactive Section Jump Dots on Home Page */}
      {activePage === 'home' && (
        <div className="flex flex-col items-center gap-1.5 py-1">
          {homeSections.map((sec) => {
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToElement(sec.id)}
                title={isAr ? sec.labelAr : sec.labelEn}
                aria-label={isAr ? sec.labelAr : sec.labelEn}
                className="group relative p-2 rounded-xl bg-white/5 hover:bg-[#00838B] text-[#D6CEBF] hover:text-white transition-all"
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute top-1/2 -translate-y-1/2 start-full ms-2.5 px-2.5 py-1 rounded-lg bg-[#18181B] text-[#FAF9F5] border border-[#00838B]/40 text-[11px] font-semibold whitespace-nowrap shadow-lg">
                  {isAr ? sec.labelAr : sec.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Smooth Scroll to Top Action */}
      {scrollPct > 8 && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={isAr ? 'العودة إلى أعلى الصفحة' : 'Scroll to top'}
          className="p-2 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] transition-colors"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </motion.button>
      )}
    </div>
  );
};
