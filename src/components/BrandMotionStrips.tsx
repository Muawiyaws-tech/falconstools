import React, { useEffect, useRef, useState } from 'react';
import { animate, useInView } from 'motion/react';
import { Award, MapPin, PackageSearch, ShieldCheck } from 'lucide-react';

interface StripProps {
  isAr: boolean;
}

const TICKER_ITEMS: { ar: string; en: string }[] = [
  { ar: 'FALCONS TOOLS', en: 'FALCONS TOOLS' },
  { ar: 'OKHR TOOLS', en: 'OKHR TOOLS' },
  { ar: 'محركات Brushless 21V', en: 'Brushless 21V Platform' },
  { ar: 'كفالة ذهبية شاملة', en: 'Full Gold Warranty' },
  { ar: 'أسعار جملة للتجار', en: 'Wholesale Dealer Pricing' },
  { ar: 'توصيل لكل المحافظات', en: 'Delivery to Every Governorate' },
  { ar: 'سرمدا · حلب · طرطوس', en: 'Sarmada · Aleppo · Tartus' },
  { ar: 'صيانة وقطع تبديل أصلية', en: 'Genuine Spare Parts & Service' },
];

/** Infinite, pausable ticker of brand promises. Pure CSS, so it costs nothing at runtime. */
export const BrandTicker: React.FC<StripProps> = ({ isAr }) => {
  const renderRun = (copy: number) => (
    <ul className="flex items-center" aria-hidden={copy > 0 ? true : undefined}>
      {TICKER_ITEMS.map((item) => (
        <li
          key={`${copy}-${item.en}`}
          className="flex items-center gap-6 px-6 text-sm sm:text-base font-semibold tracking-wide text-white whitespace-nowrap"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#22B2BC] shrink-0" />
          <span className={isAr ? '' : 'font-mono-tabular uppercase'}>
            {isAr ? item.ar : item.en}
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className="brand-ticker overflow-hidden bg-[#18181B] border-y border-[#00838B]/40 py-4 select-none"
      aria-label={isAr ? 'شريط مزايا الشركة' : 'Brand highlights'}
      role="marquee"
    >
      <div className="brand-ticker-track">
        {renderRun(0)}
        {renderRun(1)}
      </div>
    </div>
  );
};

interface StatDef {
  id: string;
  icon: React.ReactNode;
  value: number | null; // null = static label
  staticLabel?: string;
  labelAr: string;
  labelEn: string;
  suffix?: string;
}

const STATS: StatDef[] = [
  {
    id: 'products',
    icon: <PackageSearch className="w-5 h-5" />,
    value: 652,
    labelAr: 'معدة معتمدة في الكتالوج',
    labelEn: 'Certified tools in catalog',
  },
  {
    id: 'branches',
    icon: <MapPin className="w-5 h-5" />,
    value: 3,
    labelAr: 'فروع في سوريا',
    labelEn: 'Branches across Syria',
  },
  {
    id: 'warranty',
    icon: <ShieldCheck className="w-5 h-5" />,
    value: 12,
    suffix: '',
    labelAr: 'شهراً كفالة ذهبية',
    labelEn: 'Months gold warranty',
  },
  {
    id: 'est',
    icon: <Award className="w-5 h-5" />,
    value: null,
    staticLabel: '2014',
    labelAr: 'عام التأسيس في سرمدا',
    labelEn: 'Founded in Sarmada',
  },
];

const CountUp: React.FC<{ to: number; active: boolean }> = ({ to, active }) => {
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;
    const controls = animate(0, to, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [active, to]);

  return <>{display}</>;
};

/** Stats band with count-up numbers that play once when scrolled into view. */
export const BrandStatsStrip: React.FC<StripProps> = ({ isAr }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section
      ref={ref}
      aria-label={isAr ? 'أرقام دُسُر' : 'Dussur by the numbers'}
      className="bg-white border-b border-[#E6E1D6]"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
        {STATS.map((stat, idx) => (
          <div
            key={stat.id}
            className="relative pt-6 lg:border-s lg:border-[#E6E1D6] lg:ps-8 first:border-s-0"
          >
            <span className="absolute top-0 start-0 h-0.5 w-10 bg-[#00838B]" />
            <div className="flex items-center gap-2 text-[#00838B] mb-3">
              {stat.icon}
              <span className="font-mono-tabular text-[11px] tracking-widest">
                0{idx + 1}
              </span>
            </div>
            <div className="font-mono-tabular text-4xl sm:text-5xl font-bold text-[#18181B] tabular-nums">
              {stat.value === null ? (
                stat.staticLabel
              ) : (
                <CountUp to={stat.value} active={inView} />
              )}
              {stat.suffix}
            </div>
            <p className="mt-2 text-xs sm:text-sm text-[#57534E]">
              {isAr ? stat.labelAr : stat.labelEn}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
