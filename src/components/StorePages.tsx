import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Building2,
  Check,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  BranchInfo,
  BrandConfig,
  BundleOffer,
  CategoryInfo,
  ContactInquiry,
  Language,
  OrderMode,
  Product,
  SiteConfig,
} from '../types/catalog';
import { ProductCard } from './ProductCard';
import { Reveal, Tilt } from './Motion';
import { InteractiveBranchesMap } from './InteractiveBranchesMap';

/* ============================================================================
 * 1. BEST OFFERS & B2B BUNDLES PAGE (صفحة أفضل العروض وحزم المقاولين)
 * ==========================================================================*/
interface OffersPageViewProps {
  products: Product[];
  bundles: BundleOffer[];
  categories: CategoryInfo[];
  lang: Language;
  orderMode: OrderMode;
  comparedIds: string[];
  cartItems: { productId: string; quantity: number }[];
  selectedBranch: BranchInfo;
  onAddToCart: (product: Product, qty: number) => void;
  onDirectWhatsApp: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  onOpenDetail: (product: Product) => void;
  onOrderBundleWhatsApp: (bundle: BundleOffer) => void;
}

export const OffersPageView: React.FC<OffersPageViewProps> = ({
  products,
  bundles,
  categories,
  lang,
  orderMode,
  comparedIds,
  cartItems,
  onAddToCart,
  onDirectWhatsApp,
  onToggleCompare,
  onOpenDetail,
  onOrderBundleWhatsApp,
}) => {
  const isAr = lang === 'ar';
  const offerProducts = products.filter(
    (p) => p.isOffer || (p.originalPrice && p.originalPrice > p.retailPrice)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-16">
      {/* Luxury Offers Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="bg-white border border-[#E6E1D6] rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#00838B] font-semibold mb-3">
            {isAr
              ? 'معرض العروض الموسمي 2026'
              : 'SEASONAL EXPO 2026'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#18181B] mb-3">
            {isAr
              ? 'معرض الورشة الذهبية'
              : 'The Golden Workshop Expo'}
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
            {isAr
              ? 'ثلاثة أجنحة مختارة بأسعار مخفضة لحزم متكاملة.'
              : 'Three curated halls with reduced prices on complete packs.'}
          </p>
        </div>

        <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-5 shrink-0 min-w-[250px]">
          <span className="text-xs text-[#78716C] block mb-1">
            {isAr ? 'عروض نشطة' : 'Active deals'}
          </span>
          <span className="text-2xl font-bold font-mono-tabular text-[#18181B] block">
            {offerProducts.length + bundles.length}{' '}
            {isAr ? 'عرضاً' : 'deals'}
          </span>
          <span className="text-xs text-[#00838B] font-medium mt-1 block">
            {isAr ? 'بكفالة رسمية' : 'With official warranty'}
          </span>
        </div>
      </motion.div>

      {/* Contractor Combo Bundles */}
      <section aria-label={isAr ? 'حزم المقاولين' : 'Contractor Bundles'}>
        <div className="mb-6">
          <p className="text-[11px] tracking-[0.22em] text-[#00838B] font-semibold uppercase mb-2">
            {isAr ? '01 · الأجنحة' : '01 · HALLS'}
          </p>
          <h2 className="text-2xl font-bold text-[#18181B]">
            {isAr ? 'الأجنحة الثلاثة' : 'The three halls'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {bundles.map((bundle, idx) => {
            const savings = bundle.regularPrice - bundle.bundlePrice;
            return (
              <Tilt key={bundle.id} className="h-full">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="h-full bg-white border border-[#00838B]/60 rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-xl transition-shadow duration-500"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs mb-3 pb-3 border-b border-[#F3F1EC]">
                    <span className="font-bold font-mono-tabular text-[#18181B]">
                      {bundle.brand} · {bundle.code}
                    </span>
                    <span className="text-[#00838B] font-semibold text-end">
                      {isAr ? bundle.badgeAr : bundle.badgeEn}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#18181B] mb-2">
                    {isAr ? bundle.titleAr : bundle.titleEn}
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed mb-4">
                    {isAr ? bundle.descriptionAr : bundle.descriptionEn}
                  </p>

                  <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-3.5 mb-5">
                    <span className="block text-[11px] text-[#78716C] mb-1.5">
                      {isAr ? 'الموديلات المتضمنة في الحزمة:' : 'Included Tool Models:'}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular font-bold text-[#18181B]">
                      {bundle.includedModels.map((m, idx) => (
                        <React.Fragment key={m}>
                          {idx > 0 && <span className="text-[#00838B]">+</span>}
                          <span>{m}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F3F1EC]">
                  <div className="flex items-baseline justify-between mb-4">
                    <div>
                      <span className="text-[11px] text-[#78716C] block">
                        {isAr ? 'سعر الحزمة المتكاملة' : 'Complete Bundle Price'}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold font-mono-tabular text-[#18181B]">
                          ${bundle.bundlePrice}
                        </span>
                        <span className="text-xs font-mono-tabular text-[#78716C] line-through">
                          ${bundle.regularPrice}
                        </span>
                        <span className="text-xs font-mono-tabular text-[#00838B] font-semibold">
                          (-${savings})
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOrderBundleWhatsApp(bundle)}
                    className="w-full py-3 px-4 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#00838B]" />
                    <span>
                      {isAr
                        ? 'اطلب الحزمة الكاملة عبر واتساب'
                        : 'Order Complete Bundle via WhatsApp'}
                    </span>
                  </button>
                </div>
              </motion.div>
              </Tilt>
            );
          })}
        </div>
      </section>

      {/* Individual Discounted Tools Grid */}
      <section aria-label={isAr ? 'المنتجات المخفضة' : 'Discounted Products'}>
        <div className="mb-6">
          <p className="text-[11px] tracking-[0.22em] text-[#00838B] font-semibold uppercase mb-2">
            {isAr ? '02 · هذا الأسبوع' : '02 · THIS WEEK'}
          </p>
          <h2 className="text-2xl font-bold text-[#18181B]">
            {isAr ? 'عروض هذا الأسبوع' : 'This week\'s deals'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {offerProducts.map((product) => {
            const cat = categories.find((c) => c.id === product.categoryId);
            const inCart =
              cartItems.find((i) => i.productId === product.id)?.quantity || 0;
            return (
              <ProductCard
                key={product.id}
                product={product}
                category={cat}
                lang={lang}
                orderMode={orderMode}
                isCompared={comparedIds.includes(product.id)}
                inCartQty={inCart}
                onAddToCart={onAddToCart}
                onDirectWhatsApp={onDirectWhatsApp}
                onToggleCompare={onToggleCompare}
                onOpenDetail={onOpenDetail}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * 2. ABOUT US & EXPANDED BRANDS SHOWCASE PAGE (صفحة من نحن وماركات Falcons & OKHR)
 * ==========================================================================*/
interface AboutPageViewProps {
  siteConfig: SiteConfig;
  brandConfigs: BrandConfig[];
  lang: Language;
  onExploreBrandCatalog: (brand: 'FALCONS' | 'OKHR') => void;
}

export const AboutPageView: React.FC<AboutPageViewProps> = ({
  siteConfig,
  brandConfigs,
  lang,
  onExploreBrandCatalog,
}) => {
  const isAr = lang === 'ar';

  const milestones = [
    {
      year: '2014',
      titleAr: 'التأسيس والانطلاق في سرمدا',
      titleEn: 'Foundation in Sarmada',
      descAr:
        'تأسيس شركة دُسُر التجارية تحت مظلة شركة أبناء وليد عبود لتوفير معدات صناعية موثوقة للمهندسين والمقاولين.',
      descEn:
        'Founded in Sarmada under Walid Abboud & Sons to supply high-reliability industrial tools.',
    },
    {
      year: '2018',
      titleAr: 'إطلاق وتوسيع سلاسل Falcons Tools و OKHR Tools',
      titleEn: 'Expansion of Falcons Tools & OKHR Tools Lines',
      descAr:
        'اعتماد مواصفات هندسية خاصة بمحركات نحاسية 100% وأطقم فولاذ الكروم فاناديوم المقاوم للصدأ.',
      descEn:
        'Standardized bespoke copper-winding motors and heat-treated Chrome-Vanadium tool kits.',
    },
    {
      year: '2022',
      titleAr: 'التوسع الإقليمي في حلب وطرطوس',
      titleEn: 'Regional Expansion to Aleppo & Tartus',
      descAr:
        'افتتاح مراكز التوزيع وصالات العرض في جادة الخندق (حلب) والخريبات (طرطوس) لخدمة تجار الجملة والمشاريع.',
      descEn:
        'Opened flagship B2B distribution hubs in Jadat Al-Khandaq (Aleppo) and Al-Khreibat (Tartus).',
    },
    {
      year: '2026',
      titleAr: 'منظومة 21V Brushless والمنصة الرقمية الذكية',
      titleEn: '21V Brushless Ecosystem & Digital B2B Catalog',
      descAr:
        'إطلاق الجيل الأحدث من المعدات اللاسلكية بدون فحمات مع منصة الطلب الرقمي المباشر للتجار والمهندسين.',
      descEn:
        'Launched our next-generation 21V brushless cordless platform and digital B2B ordering portal.',
    },
  ];

  const pillars = [
    {
      icon: Award,
      titleAr: 'الرؤية الهندسية',
      titleEn: 'Engineering Vision',
      bodyAr: siteConfig.visionAr,
      bodyEn: siteConfig.visionEn,
    },
    {
      icon: ShieldCheck,
      titleAr: 'فحص الجودة والضمان الحقيقي',
      titleEn: 'Strict QC & Genuine Warranty',
      bodyAr:
        'تخضع كافة معدات Falcons و OKHR لاختبارات عزم وحرارة معملية قبل التوريد، مع توفر قطع التبديل الأصلية في كل فرع.',
      bodyEn:
        'Every Falcons and OKHR unit undergoes torque and thermal testing, backed by genuine spare parts in every branch.',
    },
    {
      icon: Building2,
      titleAr: 'شراكة الجملة والتجزئة',
      titleEn: 'B2B Merchant & Contractor Network',
      bodyAr:
        'ندعم تجار المعدات وشركات المقاولات بأسعار جملة تنافسية وشحن سريع من فروعنا الثلاثة.',
      bodyEn:
        'Serving hardware dealers and contractors with tiered wholesale rates and fast dispatch from three branches.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-20">
      {/* Hero: dark editorial band with the key figures */}
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-[#18181B] text-[#FAF9F5] p-8 sm:p-14">
          <div
            aria-hidden="true"
            className="absolute -top-32 -end-32 w-[28rem] h-[28rem] rounded-full bg-[radial-gradient(circle,rgba(0,131,139,0.28),transparent_65%)]"
          />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#22B2BC] font-semibold mb-5">
                {isAr ? 'من نحن · منذ 2014' : 'About Dussur · Since 2014'}
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold leading-[1.2] tracking-tight mb-6">
                {isAr ? siteConfig.aboutTitleAr : siteConfig.aboutTitleEn}
              </h1>
              <p className="text-sm sm:text-base text-[#D6CEBF] leading-relaxed max-w-2xl">
                {isAr ? siteConfig.aboutStoryAr : siteConfig.aboutStoryEn}
              </p>
            </div>

            <dl className="lg:col-span-5 grid grid-cols-2 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10 self-end">
              {[
                { v: '2014', ar: 'سنة التأسيس', en: 'Founded' },
                { v: '3', ar: 'فروع رسمية', en: 'Official branches' },
                { v: '652', ar: 'معدة في الكتالوج', en: 'Tools in catalog' },
                { v: '2', ar: 'علامتان حصريتان', en: 'Exclusive brands' },
              ].map((f) => (
                <div key={f.v} className="bg-[#18181B] p-6">
                  <dt className="text-[11px] text-[#A8A29E]">{isAr ? f.ar : f.en}</dt>
                  <dd className="mt-2 text-3xl font-bold font-mono-tabular text-[#FAF9F5] tabular-nums">
                    {f.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Reveal>

      {/* Three pillars, numbered */}
      <section aria-label={isAr ? 'ركائز الشركة' : 'Company pillars'}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={idx} delay={idx * 0.08}>
                <Tilt className="h-full">
                  <div className="h-full bg-white border border-[#E6E1D6] rounded-2xl p-7 shadow-xs hover:shadow-xl transition-shadow duration-500">
                    <div className="flex items-center justify-between mb-7">
                      <span className="w-11 h-11 rounded-xl bg-[#FAF9F5] border border-[#E6E1D6] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[#00838B]" />
                      </span>
                      <span className="text-xs font-mono-tabular text-[#A8A29E]">0{idx + 1}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#18181B] mb-2.5">
                      {isAr ? item.titleAr : item.titleEn}
                    </h3>
                    <p className="text-sm text-[#57534E] leading-relaxed">
                      {isAr ? item.bodyAr : item.bodyEn}
                    </p>
                  </div>
                </Tilt>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Brands */}
      <section aria-label={isAr ? 'تفاصيل العلامات التجارية' : 'Brand Showcases'}>
        <Reveal>
          <div className="mb-10 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#00838B] font-semibold mb-3">
              {isAr ? 'العلامات الحصرية' : 'Exclusive brands'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B] leading-snug">
              {isAr
                ? 'Falcons Tools و OKHR Tools'
                : 'Falcons Tools & OKHR Tools'}
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {brandConfigs.map((brand, idx) => (
            <Reveal key={brand.id} delay={idx * 0.1}>
              <Tilt className="h-full">
                <div className="h-full bg-white border border-[#E6E1D6] rounded-2xl p-8 sm:p-9 flex flex-col justify-between shadow-xs hover:shadow-xl transition-shadow duration-500">
                  <div>
                    <div className="flex items-start justify-between pb-6 mb-6 border-b border-[#EFECE6]">
                      <div>
                        <span className="text-3xl font-bold font-mono-tabular text-[#18181B] block tracking-tight">
                          {brand.name}
                        </span>
                        <span className="mt-1.5 block text-xs text-[#00838B] font-semibold">
                          {isAr ? brand.taglineAr : brand.taglineEn}
                        </span>
                      </div>
                      <Wrench className="w-6 h-6 text-[#C9A227]" />
                    </div>

                    <p className="text-sm text-[#57534E] leading-relaxed mb-7">
                      {isAr ? brand.descriptionAr : brand.descriptionEn}
                    </p>

                    <ol className="space-y-3 text-sm text-[#57534E] mb-7">
                      {(isAr ? brand.seriesListAr : brand.seriesListEn).map(
                        (line, lineIdx) => (
                          <li key={lineIdx} className="flex items-start gap-3">
                            <span className="mt-0.5 text-[11px] font-mono-tabular font-bold text-[#00838B]">
                              0{lineIdx + 1}
                            </span>
                            <span>{line}</span>
                          </li>
                        )
                      )}
                    </ol>

                    <dl className="grid grid-cols-2 gap-px bg-[#EFECE6] rounded-xl overflow-hidden text-xs mb-7">
                      <div className="bg-[#FAF9F5] p-4">
                        <dt className="text-[#78716C] mb-1">{isAr ? 'نظام الكفالة' : 'Warranty'}</dt>
                        <dd className="font-semibold text-[#18181B]">
                          {isAr ? brand.warrantyHighlightAr : brand.warrantyHighlightEn}
                        </dd>
                      </div>
                      <div className="bg-[#FAF9F5] p-4">
                        <dt className="text-[#78716C] mb-1">{isAr ? 'المعيار الهندسي' : 'Standard'}</dt>
                        <dd className="font-semibold text-[#00838B]">
                          {isAr ? brand.countrySpecAr : brand.countrySpecEn}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <button
                    type="button"
                    onClick={() => onExploreBrandCatalog(brand.id)}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#00838B] text-xs font-bold transition-colors"
                  >
                    {isAr
                      ? `تصفح منتجات ${brand.name}`
                      : `Browse ${brand.name} products`}
                  </button>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Timeline: vertical, gold markers */}
      <section aria-label={isAr ? 'محطات الشركة' : 'Company milestones'} className="max-w-4xl mx-auto w-full">
        <Reveal>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#00838B] font-semibold mb-3">
            {isAr ? 'المسيرة' : 'Our path'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B] mb-12">
            {isAr ? 'محطات رئيسية في مسيرة دُسُر' : 'Key milestones in the Dussur story'}
          </h2>
        </Reveal>

        <ol className="relative border-s border-[#D6CEBF] ps-8 space-y-12">
          {milestones.map((m, idx) => (
            <Reveal key={m.year} delay={idx * 0.06}>
              <li className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -start-[37px] top-1.5 w-3 h-3 rounded-full bg-[#C9A227] ring-4 ring-[#FAF9F5]"
                />
                <span className="text-sm font-mono-tabular font-bold text-[#00838B]">{m.year}</span>
                <h3 className="mt-1.5 text-lg font-bold text-[#18181B]">
                  {isAr ? m.titleAr : m.titleEn}
                </h3>
                <p className="mt-2 text-sm text-[#57534E] leading-relaxed max-w-2xl">
                  {isAr ? m.descAr : m.descEn}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>
    </div>
  );
};

/* ============================================================================
 * 3. DEDICATED BRANCHES PAGE (صفحة الفروع وخريطة الإمداد التفاعلية)
 * ==========================================================================*/
interface BranchesPageViewProps {
  branches: BranchInfo[];
  selectedBranch: BranchInfo;
  siteConfig: SiteConfig;
  lang: Language;
  onSelectBranch: (branch: BranchInfo) => void;
}

export const BranchesPageView: React.FC<BranchesPageViewProps> = ({
  branches,
  selectedBranch,
  siteConfig,
  lang,
  onSelectBranch,
}) => {
  const isAr = lang === 'ar';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="bg-white border border-[#E6E1D6] rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div>
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold mb-2">
            {isAr
              ? 'شبكة الفروع والمراكز اللوجستية · SHOWROOMS & HUBS'
              : 'REGIONAL SHOWROOMS & DISTRIBUTION CENTERS'}
          </p>
          <h1 className="text-3xl font-bold text-[#18181B] mb-2">
            {isAr
              ? 'فروع شركة دُسُر التجارية وخريطة التوريد التفاعلية'
              : 'Dussur Store Showrooms & Interactive Logistics Map'}
          </h1>
          <p className="text-sm text-[#57534E] max-w-2xl">
            {isAr
              ? 'تفضل بزيارة صالات العرض المعتمدة لمعاينة معدات Falcons Tools و OKHR Tools مباشرة، أو تفاعل مع الخريطة لاختيار الفرع الأقرب إليك وحساب مسار التوريد.'
              : 'Visit our official showrooms to inspect Falcons Tools and OKHR Tools in person, or use the interactive map below to select your nearest hub.'}
          </p>
        </div>

        <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-5 shrink-0">
          <div className="flex items-center gap-2 text-xs font-bold text-[#18181B] mb-1">
            <Clock className="w-4 h-4 text-[#00838B]" />
            <span>
              {isAr ? 'مواعيد الدوام الموحدة' : 'Unified Showroom Hours'}
            </span>
          </div>
          <p className="text-xs text-[#57534E]">
            {isAr ? siteConfig.workingHoursAr : siteConfig.workingHoursEn}
          </p>
        </div>
      </motion.div>

      {/* Interactive Branches & Logistics Map */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        <InteractiveBranchesMap
          branches={branches}
          selectedBranch={selectedBranch}
          lang={lang}
          onSelectBranch={onSelectBranch}
        />
      </motion.div>

      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#00838B] font-semibold mb-2">
          {isAr ? 'الفروع الثلاثة' : 'The three branches'}
        </p>
        <h2 className="text-2xl font-bold text-[#18181B]">
          {isAr ? 'اختر الفرع الأقرب إليك' : 'Choose the branch nearest you'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {branches.map((branch, idx) => {
          const isSelected = selectedBranch.id === branch.id;
          return (
            <motion.div
              key={branch.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              className={`rounded-2xl p-7 border transition-all duration-500 shadow-sm hover:shadow-xl flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#18181B] text-[#FAF9F5] border-[#00838B] shadow-xl'
                  : 'bg-white text-[#18181B] border-[#E6E1D6] hover:border-[#00838B]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-4">
                  <span className="text-[#00838B] font-bold">
                    {isAr ? branch.badgeAr : branch.badgeEn}
                  </span>
                  <MapPin className="w-4 h-4 text-[#00838B]" />
                </div>

                <h2 className="text-xl font-bold mb-2">
                  {isAr ? branch.cityAr : branch.cityEn}
                </h2>
                <p
                  className={`text-xs leading-relaxed mb-5 ${
                    isSelected ? 'text-[#D6CEBF]' : 'text-[#57534E]'
                  }`}
                >
                  {isAr ? branch.addressAr : branch.addressEn}
                </p>

                <div className="space-y-2.5 text-xs pt-4 border-t border-[#E6E1D6]/20 mb-6">
                  {branch.managerAr && (
                    <div className="flex items-center justify-between">
                      <span
                        className={
                          isSelected ? 'text-[#D6CEBF]' : 'text-[#78716C]'
                        }
                      >
                        {isAr ? 'القسم المختص:' : 'Department:'}
                      </span>
                      <span className="font-medium">
                        {isAr ? branch.managerAr : branch.managerEn}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between font-mono-tabular">
                    <span
                      className={
                        isSelected ? 'text-[#D6CEBF]' : 'text-[#78716C]'
                      }
                    >
                      {isAr ? 'هاتف الفرع:' : 'Direct Phone:'}
                    </span>
                    <span dir="ltr">{branch.phone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span
                      className={
                        isSelected ? 'text-[#D6CEBF]' : 'text-[#78716C]'
                      }
                    >
                      {isAr ? 'الدوام:' : 'Hours:'}
                    </span>
                    <span>{isAr ? '٩ ص – ٩ م' : '9:00 AM – 9:00 PM'}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectBranch(branch)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors ${
                    isSelected
                      ? 'bg-[#00838B] text-white'
                      : 'bg-[#FAF9F5] text-[#18181B] border border-[#D6CEBF] hover:border-[#18181B]'
                  }`}
                >
                  {isSelected
                    ? isAr
                      ? 'فرعك المختار ✓'
                      : 'Active Branch ✓'
                    : isAr
                      ? 'اعتماد هذا الفرع'
                      : 'Set Active Branch'}
                </button>

                <a
                  href={`https://wa.me/${branch.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    isSelected
                      ? 'bg-white/10 text-[#FAF9F5] hover:bg-white/20'
                      : 'bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A]'
                  }`}
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#00838B]" />
                  <span>{isAr ? 'مراسلة واتساب' : 'WhatsApp'}</span>
                </a>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. CONTACT US & B2B INQUIRY PAGE (صفحة اتصل بنا وطلبات الجملة والوكالات)
 * ==========================================================================*/
interface ContactPageViewProps {
  branches: BranchInfo[];
  siteConfig: SiteConfig;
  lang: Language;
  onSubmitInquiry: (inquiry: Omit<ContactInquiry, 'id' | 'createdAt' | 'status'>) => void;
}

export const ContactPageView: React.FC<ContactPageViewProps> = ({
  branches,
  siteConfig,
  lang,
  onSubmitInquiry,
}) => {
  const isAr = lang === 'ar';
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [branchId, setBranchId] = useState(branches[0]?.id || 'sarmada');
  const [inquiryType, setInquiryType] = useState<
    'wholesale' | 'retail' | 'partnership' | 'support'
  >('wholesale');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !message.trim()) {
      setFormError(
        isAr
          ? 'يرجى تعبئة الاسم ورقم الهاتف ونص الرسالة لإرسال الطلب.'
          : 'Please fill in your name, phone number, and message.'
      );
      return;
    }

    setFormError(null);
    onSubmitInquiry({
      fullName: fullName.trim(),
      companyName: companyName.trim(),
      phone: phone.trim(),
      branchId,
      inquiryType,
      message: message.trim(),
    });
    setSubmitted(true);
    setFullName('');
    setCompanyName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Right Info Column */}
        <div className="relative overflow-hidden lg:col-span-5 bg-white border border-[#E6E1D6] rounded-2xl p-8 sm:p-9 space-y-6 shadow-xs">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A227] to-transparent" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#00838B] font-semibold mb-3">
              {isAr ? 'تواصل مباشر · CONTACT US' : 'DIRECT B2B & RETAIL DESK'}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#18181B] leading-tight mb-4">
              {isAr
                ? 'اتصل بشركة دُسُر التجارية'
                : 'Contact Dussur Trading Company'}
            </h1>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              {isAr
                ? 'فريق المبيعات الهندسية وخدمة تجار الجملة جاهز للرد على استفساراتكم، وتقديم عروض الأسعار للمشاريع والمناقصات.'
                : 'Our engineering sales and wholesale desk is ready to assist with B2B quotes, dealership requests, and technical support.'}
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#EFECE6] text-xs">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#00838B] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#18181B] block">
                  {isAr ? 'البريد الإلكتروني الرسمي' : 'Official Email'}
                </span>
                <a
                  href={`mailto:${siteConfig.officialEmail}`}
                  className="font-mono-tabular text-[#00838B] hover:underline"
                >
                  {siteConfig.officialEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#00838B] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#18181B] block">
                  {isAr ? 'ساعات العمل' : 'Working Hours'}
                </span>
                <span className="text-[#57534E]">
                  {isAr ? siteConfig.workingHoursAr : siteConfig.workingHoursEn}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFECE6] space-y-2.5">
              <span className="font-bold text-[#18181B] block">
                {isAr ? 'أرقام الفروع المباشرة:' : 'Direct Branch Lines:'}
              </span>
              {branches.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between bg-[#FAF9F5] border border-[#E6E1D6] rounded-lg px-3.5 py-2.5"
                >
                  <span className="font-medium text-[#18181B]">
                    {isAr ? b.cityAr : b.cityEn}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#00838B]" dir="ltr">
                    {b.phone}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact & Wholesale Quote Form */}
        <div className="lg:col-span-7 bg-white border border-[#E6E1D6] rounded-2xl p-8 sm:p-9 shadow-xs">
          <h2 className="text-xl font-bold text-[#18181B] mb-2">
            {isAr
              ? 'نموذج المراسلة وطلب تسعيرة الجملة أو الوكالة'
              : 'Send an Inquiry or Request B2B Quote'}
          </h2>
          <p className="text-xs text-[#78716C] mb-6">
            {isAr
              ? 'تصل رسالتك مباشرة إلى لوحة التحكم المركزية للإدارة مع إمكانية المتابعة الفورية عبر واتساب.'
              : 'Your inquiry is logged directly in the executive control panel for priority response.'}
          </p>

          {submitted && (
            <div
              role="status"
              className="mb-6 p-4 rounded-xl bg-[#18181B] text-[#FAF9F5] border border-[#00838B] flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold text-[#00838B]">
                  {isAr
                    ? 'تم استلام رسالتكم بنجاح في قسم المبيعات والإدارة!'
                    : 'Your inquiry has been received by our sales desk!'}
                </p>
                <p className="text-[#D6CEBF] mt-0.5">
                  {isAr
                    ? 'سيتواصل معكم فريق الفرع المختار في أقرب وقت.'
                    : 'Our branch representative will contact you shortly.'}
                </p>
              </div>
              <Check className="w-5 h-5 text-[#00838B]" />
            </div>
          )}

          {formError && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#991B1B]/10 border border-[#991B1B]/30 text-xs text-[#991B1B] font-medium">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-fullname"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  {isAr ? 'الاسم الكامل *' : 'Full Name *'}
                </label>
                <input
                  id="contact-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isAr ? 'مثال: م. أحمد المحمد' : 'e.g. Eng. Ahmad'}
                  className="w-full bg-white border border-[#D6CEBF] rounded-xl focus:ring-4 focus:ring-[#00838B]/10 px-3.5 py-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-company"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  {isAr ? 'اسم الشركة / الورشة / المتجر' : 'Company / Workshop'}
                </label>
                <input
                  id="contact-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder={
                    isAr ? 'مثال: مؤسسة البناء الحديث' : 'e.g. Modern Build Co.'
                  }
                  className="w-full bg-white border border-[#D6CEBF] rounded-xl focus:ring-4 focus:ring-[#00838B]/10 px-3.5 py-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  {isAr ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+963 ..."
                  className="w-full bg-white border border-[#D6CEBF] rounded-xl focus:ring-4 focus:ring-[#00838B]/10 px-3.5 py-2.5 text-xs font-mono-tabular text-[#18181B] focus:outline-none focus:border-[#00838B]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-type"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  {isAr ? 'نوع الطلب' : 'Inquiry Type'}
                </label>
                <select
                  id="contact-type"
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value as any)}
                  className="w-full bg-white border border-[#D6CEBF] rounded-xl focus:ring-4 focus:ring-[#00838B]/10 px-3 py-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                >
                  <option value="wholesale">
                    {isAr ? 'طلب تسعيرة جملة للتجار' : 'B2B Wholesale Quote'}
                  </option>
                  <option value="partnership">
                    {isAr ? 'طلب وكالة أو توزيع معتمد' : 'Dealership / Agency'}
                  </option>
                  <option value="retail">
                    {isAr ? 'استفسار مبيعات تجزئة' : 'Retail Order Inquiry'}
                  </option>
                  <option value="support">
                    {isAr ? 'الضمان وقطع التبديل' : 'Warranty & Spare Parts'}
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-branch"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  {isAr ? 'الفرع الأقرب' : 'Nearest Branch'}
                </label>
                <select
                  id="contact-branch"
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full bg-white border border-[#D6CEBF] rounded-xl focus:ring-4 focus:ring-[#00838B]/10 px-3 py-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {isAr ? b.cityAr : b.cityEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-[#18181B] mb-1.5"
              >
                {isAr
                  ? 'تفاصيل الطلب أو المعدات المطلوبة *'
                  : 'Inquiry Details or Requested Models *'}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isAr
                    ? 'اكتب تفاصيل المعدات المطلوبة أو استفسارك التجاري...'
                    : 'Describe the tools, quantities, or inquiry details...'
                }
                className="w-full bg-white border border-[#D6CEBF] rounded-xl focus:ring-4 focus:ring-[#00838B]/10 p-3.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
              />
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>
                {isAr ? 'إرسال الطلب إلى الإدارة' : 'Submit Inquiry'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
