import React from 'react';
import {
  ArrowUpLeft,
  ArrowUpRight,
  Cog,
  Gauge,
  Hammer,
  Layers,
  Plug,
  Scissors,
  Settings2,
  Wrench,
  Zap,
  Disc3,
  type LucideIcon,
} from 'lucide-react';
import { CategoryInfo, CategoryId, Language, Product } from '../types/catalog';
import { Reveal, Magnetic } from './Motion';

const ICONS: Partial<Record<CategoryId, LucideIcon>> = {
  'welding-inverters': Zap,
  'drills-hammers': Hammer,
  'angle-grinders': Disc3,
  'impact-wrenches': Cog,
  'hand-tools-kits': Wrench,
  'screws-fasteners': Layers,
  accessories: Plug,
  'hand-wrenches': Settings2,
  'hand-pliers': Scissors,
  'hand-service': Gauge,
};

interface CategoryShowcaseProps {
  lang: Language;
  categories: CategoryInfo[];
  products: Product[];
  onOpenCategory: (id: CategoryId) => void;
  onViewAll: () => void;
}

/**
 * Category tiles as icon cards with live product counts.
 * Hover lifts the tile and reveals an arrow; the tile is a single large target.
 */
export const CategoryShowcase: React.FC<CategoryShowcaseProps> = ({
  lang,
  categories,
  products,
  onOpenCategory,
  onViewAll,
}) => {
  const isAr = lang === 'ar';
  const counts = categories.reduce<Record<string, number>>((acc, c) => {
    acc[c.id] = products.filter((p) => p.categoryId === c.id).length;
    return acc;
  }, {});

  return (
    <section id="categories" className="relative py-24 sm:py-28 border-b border-[#E6E1D6]">
      <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-[11px] font-mono-tabular uppercase tracking-[0.25em] text-[#00838B] font-semibold mb-3">
              {isAr ? 'الفئات' : 'Categories'}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#18181B]">
              {isAr ? 'اختر أداتك حسب العمل' : 'Choose your tool by the job'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onViewAll}
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#18181B] hover:text-[#00838B] transition-colors"
          >
            <span>{isAr ? 'كل المنتجات' : 'All products'}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#E6E1D6] rounded-3xl overflow-hidden border border-[#E6E1D6]">
          {categories.map((cat, idx) => {
            const Icon = ICONS[cat.id] || Wrench;
            return (
              <Reveal key={cat.id} delay={idx * 0.06} y={20}>
                <Magnetic
                  strength={0.08}
                  onClick={() => onOpenCategory(cat.id)}
                  ariaLabel={isAr ? cat.nameAr : cat.nameEn}
                  className="group relative w-full h-full min-h-[220px] bg-white p-8 text-start overflow-hidden transition-colors duration-500 hover:bg-[#18181B]"
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-[radial-gradient(circle_at_80%_0%,rgba(0,131,139,0.35),transparent_60%)]" />
                  <div className="relative flex h-full flex-col justify-between gap-10">
                    <div className="flex items-start justify-between">
                      <span className="w-12 h-12 rounded-2xl bg-[#00838B]/10 text-[#00838B] group-hover:bg-[#00838B] group-hover:text-white flex items-center justify-center transition-colors duration-500">
                        <Icon className="w-5 h-5" />
                      </span>
                      <ArrowUpLeft className="w-5 h-5 text-[#78716C] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:text-[#22B2BC] transition-all duration-500" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#18181B] group-hover:text-[#FAF9F5] transition-colors duration-500">
                        {isAr ? cat.nameAr : cat.nameEn}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#57534E] group-hover:text-[#D6CEBF] transition-colors duration-500 line-clamp-2">
                        {isAr ? cat.subtitleAr : cat.subtitleEn}
                      </p>
                      <p className="mt-4 text-[11px] font-mono-tabular tracking-widest text-[#00838B] group-hover:text-[#22B2BC]">
                        {counts[cat.id]} {isAr ? 'منتج' : 'products'}
                      </p>
                    </div>
                  </div>
                </Magnetic>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
