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
import { Tilt } from './Motion';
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
              ? 'العروض الموسمية وحزم المشاريع · EXCLUSIVE OFFERS'
              : 'EXCLUSIVE SEASONAL DEALS & CONTRACTOR BUNDLES'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#18181B] mb-3">
            {isAr
              ? 'أفضل العروض والحزم الهندسية المتكاملة'
              : 'Flagship Offers & Master Contractor Bundles'}
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
            {isAr
              ? 'وفّر أكثر مع حزم التجهيز المتكاملة للمقاولين والورش الصناعية، واستفد من الحسومات المباشرة على نخبة معدات Falcons Tools و OKHR Tools الأصلية.'
              : 'Maximize project value with curated multi-tool contractor packages and direct seasonal savings across Falcons Tools and OKHR Tools.'}
          </p>
        </div>

        <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-5 shrink-0 min-w-[250px]">
          <span className="text-xs text-[#78716C] block mb-1">
            {isAr ? 'عدد العروض النشطة حالياً' : 'Active Verified Deals'}
          </span>
          <span className="text-2xl font-bold font-mono-tabular text-[#18181B] block">
            {offerProducts.length + bundles.length}{' '}
            {isAr ? 'عرض وحزمة' : 'Deals & Bundles'}
          </span>
          <span className="text-xs text-[#00838B] font-medium mt-1 block">
            {isAr
              ? 'شاملة الكفالة الذهبية المعتمدة'
              : 'Backed by Full Official Warranty'}
          </span>
        </div>
      </motion.div>

      {/* Contractor Combo Bundles */}
      <section aria-label={isAr ? 'حزم المقاولين' : 'Contractor Bundles'}>
        <div className="mb-6">
          <p className="text-[11px] tracking-[0.22em] text-[#00838B] font-semibold uppercase mb-2">
            {isAr ? '01 · حزم التوفير المتكاملة' : '01 · MASTER COMBO PACKAGES'}
          </p>
          <h2 className="text-2xl font-bold text-[#18181B]">
            {isAr
              ? 'حزم تجهيز المقاولين والورش الصناعية'
              : 'Curated Contractor & Workshop Bundles'}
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
            {isAr ? '02 · عروض المعدات الفردية' : '02 · INDIVIDUAL TOOL OFFERS'}
          </p>
          <h2 className="text-2xl font-bold text-[#18181B]">
            {isAr
              ? 'معدات مشمولة بالحسم المباشر'
              : 'Tools with Direct Promotional Pricing'}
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-16">
      {/* Corporate Story Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="bg-white border border-[#E6E1D6] rounded-2xl p-8 sm:p-12"
      >
        <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold mb-3">
          {isAr
            ? 'من نحن · إرث صناعي راسخ منذ 2014'
            : 'ABOUT DUSSUR TRADING CO. · EST. 2014'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#18181B] mb-5 max-w-3xl">
          {isAr ? siteConfig.aboutTitleAr : siteConfig.aboutTitleEn}
        </h1>
        <p className="text-base text-[#57534E] leading-relaxed max-w-4xl mb-8">
          {isAr ? siteConfig.aboutStoryAr : siteConfig.aboutStoryEn}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#EFECE6]">
          <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-5">
            <Award className="w-6 h-6 text-[#00838B] mb-2.5" />
            <h3 className="text-sm font-bold text-[#18181B] mb-1">
              {isAr ? 'الرؤية الهندسية' : 'Engineering Vision'}
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              {isAr ? siteConfig.visionAr : siteConfig.visionEn}
            </p>
          </div>

          <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-5">
            <ShieldCheck className="w-6 h-6 text-[#00838B] mb-2.5" />
            <h3 className="text-sm font-bold text-[#18181B] mb-1">
              {isAr
                ? 'فحص الجودة والضمان الحقيقي'
                : 'Strict QC & Genuine Warranty'}
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              {isAr
                ? 'تخضع كافة معدات Falcons و OKHR لاختبارات عزم وحرارة معملية قبل التوريد، مع توفير قطع الغيار الأصلية وصيانة الفروع.'
                : 'Every Falcons and OKHR unit undergoes torque and thermal stress testing, backed by genuine spare parts across our branches.'}
            </p>
          </div>

          <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-5">
            <Building2 className="w-6 h-6 text-[#00838B] mb-2.5" />
            <h3 className="text-sm font-bold text-[#18181B] mb-1">
              {isAr
                ? 'شراكة الجملة والتجزئة (B2B & B2C)'
                : 'B2B Merchant & Contractor Network'}
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              {isAr
                ? 'ندعم تجار المعدات وشركات المقاولات بأسعار جملة تنافسية وشحن سريع من فروعنا في سرمدا وحلب وطرطوس.'
                : 'Empowering hardware dealers and construction firms with tiered wholesale rates and rapid dispatch.'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Expanded Brand Deep-Dive: FALCONS TOOLS & OKHR TOOLS */}
      <section aria-label={isAr ? 'تفاصيل العلامات التجارية' : 'Brand Showcases'}>
        <div className="mb-6">
          <p className="text-xs font-mono-tabular text-[#00838B] font-semibold uppercase mb-1">
            {isAr
              ? 'العلامات التجارية الحصرية لشركة دُسُر'
              : 'EXCLUSIVE DUSSUR ENGINEERING BRANDS'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B]">
            {isAr
              ? 'منظومة Falcons Tools و OKHR Tools الموسعة'
              : 'The Falcons Tools & OKHR Tools Engineering Ecosystem'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {brandConfigs.map((brand, idx) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.35, delay: idx * 0.1 }}
              className="bg-white border border-[#E6E1D6] rounded-2xl p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#EFECE6]">
                  <div>
                    <span className="text-2xl font-bold font-mono-tabular text-[#18181B] block">
                      {brand.name}
                    </span>
                    <span className="text-xs text-[#00838B] font-medium">
                      {isAr ? brand.taglineAr : brand.taglineEn}
                    </span>
                  </div>
                  <Wrench className="w-7 h-7 text-[#00838B]" />
                </div>

                <p className="text-sm text-[#57534E] leading-relaxed mb-6">
                  {isAr ? brand.descriptionAr : brand.descriptionEn}
                </p>

                <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-5 mb-6">
                  <h4 className="text-xs font-bold text-[#18181B] mb-3">
                    {isAr
                      ? 'السلاسل والخطوط الإنتاجية المعتمدة:'
                      : 'Certified Production Series & Lines:'}
                  </h4>
                  <ul className="space-y-2 text-xs text-[#57534E]">
                    {(isAr ? brand.seriesListAr : brand.seriesListEn).map(
                      (line, lineIdx) => (
                        <li key={lineIdx} className="flex items-start gap-2">
                          <span className="font-mono-tabular font-bold text-[#00838B]">
                            0{lineIdx + 1}.
                          </span>
                          <span>{line}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <div className="space-y-2 text-xs mb-6">
                  <div className="flex items-center justify-between py-2 border-b border-[#F3F1EC]">
                    <span className="text-[#78716C]">
                      {isAr ? 'نظام الكفالة:' : 'Warranty Policy:'}
                    </span>
                    <span className="font-semibold text-[#18181B]">
                      {isAr
                        ? brand.warrantyHighlightAr
                        : brand.warrantyHighlightEn}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#F3F1EC]">
                    <span className="text-[#78716C]">
                      {isAr ? 'المعيار الهندسي:' : 'Engineering Standard:'}
                    </span>
                    <span className="font-semibold text-[#00838B]">
                      {isAr ? brand.countrySpecAr : brand.countrySpecEn}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onExploreBrandCatalog(brand.id)}
                className="w-full py-3.5 px-5 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold transition-colors"
              >
                {isAr
                  ? `تصفح جميع منتجات ${brand.name}`
                  : `Explore All ${brand.name} Products`}
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Heritage Timeline (2014 - 2026) */}
      <section className="bg-white border border-[#E6E1D6] rounded-2xl p-8">
        <h3 className="text-xl font-bold text-[#18181B] mb-6">
          {isAr
            ? 'محطات رئيسية في مسيرة شركة دُسُر التجارية'
            : 'Key Milestones in Dussur Trading History'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {milestones.map((m, idx) => (
            <motion.div
              key={m.year}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-5"
            >
              <span className="text-2xl font-bold font-mono-tabular text-[#00838B] block mb-2">
                {m.year}
              </span>
              <h4 className="text-sm font-bold text-[#18181B] mb-1.5">
                {isAr ? m.titleAr : m.titleEn}
              </h4>
              <p className="text-xs text-[#57534E] leading-relaxed">
                {isAr ? m.descAr : m.descEn}
              </p>
            </motion.div>
          ))}
        </div>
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
              className={`rounded-2xl p-7 border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#18181B] text-[#FAF9F5] border-[#00838B] shadow-xl'
                  : 'bg-white text-[#18181B] border-[#E6E1D6] hover:border-[#00838B]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono-tabular mb-4">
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
                    <span>9:00 AM – 9:00 PM</span>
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
        <div className="lg:col-span-5 bg-white border border-[#E6E1D6] rounded-2xl p-8 space-y-6">
          <div>
            <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold mb-2">
              {isAr ? 'تواصل مباشر · CONTACT US' : 'DIRECT B2B & RETAIL DESK'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B] mb-3">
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
        <div className="lg:col-span-7 bg-white border border-[#E6E1D6] rounded-2xl p-8">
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
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl px-3.5 py-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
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
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl px-3.5 py-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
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
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl px-3.5 py-2.5 text-xs font-mono-tabular text-[#18181B] focus:outline-none focus:border-[#00838B]"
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
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl px-3 py-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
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
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl px-3 py-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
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
                className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl p-3.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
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
