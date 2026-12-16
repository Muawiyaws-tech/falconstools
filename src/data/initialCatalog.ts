import {
  BranchInfo,
  BrandConfig,
  BundleOffer,
  CatalogDocument,
  CategoryInfo,
  MarketingPost,
  Product,
  PromoBannerSlide,
  SiteConfig,
  TrackedOrder,
} from '../types/catalog';
import {
  DRIVE_FOLDER_PRODUCTS,
  OFFICIAL_DRIVE_MAIN_FOLDER_ID,
  OFFICIAL_DRIVE_MAIN_FOLDER_URL,
} from './driveFolderCatalog';

export { OFFICIAL_DRIVE_MAIN_FOLDER_ID, OFFICIAL_DRIVE_MAIN_FOLDER_URL };

export const INITIAL_SITE_CONFIG: SiteConfig = {
  heroKickerAr: 'الوكيل والموزع المعتمد · FALCONS TOOLS & OKHR TOOLS',
  heroKickerEn: 'OFFICIAL DISTRIBUTOR · FALCONS TOOLS & OKHR TOOLS',
  heroTitleAr: 'القوة الهندسية الفاخرة بين يدي المحترفين',
  heroTitleEn: 'Precision Engineering Hardware in Luxury Form',
  heroSubtitleAr:
    'منذ عام 2014 في سرمدا تحت مظلة شركة أبناء وليد عبود، تقدم شركة دُسُر التجارية للمهندسين والمقاولين وتجار الجملة نخبة ماكينات اللحام والعدد الكهربائية واللاسلكية ومستلزمات التثبيت من علامتي Falcons Tools و OKHR Tools بضمان معتمد وخدمة فروع متكاملة في إدلب وحلب وطرطوس.',
  heroSubtitleEn:
    'Since 2014 in Sarmada under Walid Abboud & Sons, Dussur Trading Company empowers engineers, contractors, and wholesale partners with flagship welding inverters, cordless power tools, and industrial hardware by Falcons Tools and OKHR Tools across Idlib, Aleppo, and Tartus.',
  aboutTitleAr:
    'شركة دُسُر التجارية — تحت مظلة شركة أبناء وليد عبود (تأسست 2014)',
  aboutTitleEn:
    'Dussur Trading Company — Under Walid Abboud & Sons (Est. 2014)',
  aboutStoryAr:
    'انطلقت مسيرة شركة دُسُر التجارية عام 2014 في مدينة سرمدا تحت مظلة شركة أبناء وليد عبود، برؤية هندسية واضحة تهدف إلى سد الفجوة بين المعدات الصناعية فائقة التحمل والتسعير العادل للمهندس والفني والتاجر. على مدار أكثر من عقد من الزمن، طورنا شراكات صناعية استراتيجية لإنتاج وتوريد علامتي Falcons Tools و OKHR Tools بمعايير فحص صارمة ومكونات نحاسية نقية ومحركات Brushless حديثة.',
  aboutStoryEn:
    'Founded in 2014 in Sarmada under Walid Abboud & Sons, Dussur Trading Company was built on a clear engineering vision: delivering uncompromising industrial durability at fair retail and B2B wholesale pricing through our flagship brands Falcons Tools and OKHR Tools.',
  visionAr:
    'أن نكون الشريك الهندسي الأول للمشاريع الإنشائية والصناعية وتجار المعدات في سوريا والمنطقة عبر منظومة متكاملة من المعدات الموثوقة وخدمات ما بعد البيع.',
  visionEn:
    'To stand as the premier engineering hardware partner for construction projects, workshops, and wholesale merchants through reliable tools and guaranteed after-sales support.',
  workingHoursAr:
    'طيلة أيام الأسبوع (عدا يوم الجمعة) من 9:00 صباحاً حتى 9:00 مساءً',
  workingHoursEn:
    'All days of the week (except Friday) from 9:00 AM to 9:00 PM',
  officialEmail: 'info@dussur.store',
  primaryWhatsapp: '963900140001',
  topBannerEnabled: true,
  topBannerAr:
    'شركة دُسُر التجارية — الوكيل الحصري لمعدات FALCONS TOOLS و OKHR TOOLS في سرمدا وحلب وطرطوس · كفالة ذهبية شاملة وخدمة جملة ومفرق',
  topBannerEn:
    'Dussur Trading Co. — Exclusive Distributor of FALCONS TOOLS & OKHR TOOLS in Sarmada, Aleppo & Tartus · Full Gold Warranty',
  adminPin: '2014',
  requireAdminPin: false,
};

export const INITIAL_PROMO_BANNERS: PromoBannerSlide[] = [
  {
    id: 'promo-slide-1',
    badgeAr: 'حملة تجهيز الورش والمقاولين 2026',
    badgeEn: '2026 CONTRACTOR & WORKSHOP CAMPAIGN',
    titleAr:
      'الجيل الجديد من ماكينات اللحام الصناعية MIG / TIG / MMA ومعدات 21V Brushless',
    titleEn:
      'Next-Gen Industrial IGBT Welding Inverters & 21V Brushless Power Tools',
    subtitleAr:
      'كفاءة تشغيل مستمرة للورش والمشاريع الثقيلة مع توفر كافة قطع التبديل الأصلية في فروع سرمدا وحلب وطرطوس.',
    subtitleEn:
      'Continuous-duty workshop performance backed by genuine spare parts across Sarmada, Aleppo, and Tartus.',
    ctaTextAr: 'استكشف عروض الموسم',
    ctaTextEn: 'Explore Seasonal Offers',
    targetPage: 'offers',
    highlightCode: 'MIG-271',
    active: true,
  },
  {
    id: 'promo-slide-2',
    badgeAr: 'منظومة OKHR الصناعية المتكاملة',
    badgeEn: 'OKHR INDUSTRIAL & CHROME-VANADIUM SERIES',
    titleAr:
      'أطقم الكروم فاناديوم المصفحة وكومبريسات التكسير ومغاسل الضغط العالي',
    titleEn:
      'Armored Chrome-Vanadium Mechanics Kits, SDS Hammers & Induction Washers',
    subtitleAr:
      'مصنعة وفق المعايير القياسية الألمانية DIN-ISO لتحمل أقسى ظروف العمل الميداني مع تسهيلات خاصة لتجار الجملة.',
    subtitleEn:
      'Built to DIN-ISO precision standards for extreme field durability with tiered B2B wholesale programs.',
    ctaTextAr: 'تصفح جميع المنتجات',
    ctaTextEn: 'Browse Full Catalog',
    targetPage: 'products',
    highlightCode: 'OK-SDS31',
    active: true,
  },
  {
    id: 'promo-slide-3',
    badgeAr: 'توريد الجملة والوكالات (B2B)',
    badgeEn: 'WHOLESALE & DEALERSHIP NETWORK',
    titleAr:
      'أسعار جملة خاصة للتجار وشركات المقاولات مع شحن مباشر من فروعنا الثلاثة',
    titleEn:
      'Exclusive Wholesale Pricing for Hardware Dealers & Construction Firms',
    subtitleAr:
      'تواصل مباشرة مع إدارة مبيعات الجملة في سرمدا أو حلب أو طرطوس للحصول على تسعيرة مخصصة لطلبيتك.',
    subtitleEn:
      'Connect directly with our B2B wholesale desk in Sarmada, Aleppo, or Tartus for custom project quotes.',
    ctaTextAr: 'تواصل مع قسم الجملة',
    ctaTextEn: 'Contact B2B Desk',
    targetPage: 'contact',
    highlightCode: 'B2B-PRO',
    active: true,
  },
];

export const INITIAL_CATALOG_DOCUMENTS: CatalogDocument[] = [
  {
    id: 'cat-doc-falcons',
    brand: 'FALCONS',
    edition: 'إصدار 2026',
    titleAr: 'الكتالوج الهندسي المصور — FALCONS TOOLS',
    titleEn: 'FALCONS TOOLS Illustrated Engineering Catalog',
    subtitleAr:
      'دليل المواصفات الكامل لماكينات اللحام والقطع ومعدات الشحن 21V Brushless وصواريخ الجلخ',
    subtitleEn:
      'Complete specification guide for IGBT welders, 21V brushless cordless tools & grinders',
    fileUrl: OFFICIAL_DRIVE_MAIN_FOLDER_URL,
    coverImageUrl:
      'https://lh3.googleusercontent.com/d/1OwZIdRvScicF4uHMJK_E2xKLo04wff8h=w1000',
    pagesCount: 'كتالوج رقمي تفاعلي',
    active: true,
  },
  {
    id: 'cat-doc-okhr',
    brand: 'OKHR',
    edition: 'إصدار 2026',
    titleAr: 'الكتالوج الصناعي الشامل — OKHR TOOLS',
    titleEn: 'OKHR TOOLS Master Industrial Catalog',
    subtitleAr:
      'دليل أطقم الكروم فاناديوم، كومبريسات التكسير SDS، المغاسل الصناعية، ومستلزمات الأقفال',
    subtitleEn:
      'Master catalog for Chrome-Vanadium chests, SDS hammers, pressure washers & hardware',
    fileUrl: OFFICIAL_DRIVE_MAIN_FOLDER_URL,
    coverImageUrl:
      'https://lh3.googleusercontent.com/d/1tsU1WO5uahASQqUcYsZJSMiwVM614HeU=w1000',
    pagesCount: 'كتالوج رقمي تفاعلي',
    active: true,
  },
];

export const INITIAL_MARKETING_POSTS: MarketingPost[] = [
  {
    id: 'post-1',
    tagAr: 'إصدار القمة للورش · FALCONS',
    tagEn: 'WORKSHOP FLAGSHIP · FALCONS',
    titleAr:
      'لماذا يختار محترفو الحدادة والإنشاءات ماكينة اللحام MIG 271 من Falcons؟',
    titleEn:
      'Why Metal Fabricators Choose the Falcons MIG 271 Synergic Inverter',
    contentAr:
      'تجمع ماكينة MIG 271 بين تقنية IGBT الرقمية الحديثة وثبات القوس الكهربائي حتى في ساعات العمل المتواصلة، مع استهلاك طاقة منخفض وحماية حرارية ذكية تضمن لك جودة لحام نظيفة وخالية من التطاير.',
    contentEn:
      'The MIG 271 combines next-generation digital IGBT architecture with ultra-stable arc control and thermal protection for spatter-free industrial welding.',
    imageUrl:
      'https://lh3.googleusercontent.com/d/1OwZIdRvScicF4uHMJK_E2xKLo04wff8h=w1000',
    brand: 'FALCONS',
    date: '2026-10-25',
    ctaLabelAr: 'استعراض المعدة والطلب',
    ctaLabelEn: 'Inspect & Order Tool',
    linkedModelCode: 'MIG-271',
  },
  {
    id: 'post-2',
    tagAr: 'قوة التكسير الخرساني · OKHR',
    tagEn: 'CONCRETE DEMOLITION · OKHR',
    titleAr:
      'مطارق التكسير والتثقيب SDS اوخر: هندسة مصممة لتحمل أقسى مواقع البناء',
    titleEn:
      'OKHR SDS Rotary Hammers: Engineered for Extreme Construction Sites',
    contentAr:
      'بفضل محرك النحاس النقي 100% ونظام امتصاص الاهتزاز المطور، تمنحك كومبريسات SDS من OKHR قوة طرق مضاعفة في الخرسانة المسلحة مع راحة تامة لليد طوال يوم العمل.',
    contentEn:
      'Equipped with a 100% pure copper motor and active vibration damping, OKHR SDS hammers deliver relentless impact energy into reinforced concrete.',
    imageUrl:
      'https://lh3.googleusercontent.com/d/1-oLqAjiT4Vc1iig4fjYm4VIf6lvgmmvQ=w1000',
    brand: 'OKHR',
    date: '2026-10-22',
    ctaLabelAr: 'اكتشف مواصفات المطرقة',
    ctaLabelEn: 'Explore Hammer Specs',
    linkedModelCode: 'OK-SDS31',
  },
  {
    id: 'post-3',
    tagAr: 'تجهيز مراكز الصيانة · CR-V PRO',
    tagEn: 'MASTER MECHANICS · CR-V PRO',
    titleAr:
      'صناديق وأطقم عدة الكروم فاناديوم من OKHR: استثمار يدوم لسنوات في ورشتك',
    titleEn:
      'OKHR Chrome-Vanadium Tool Chests: A Lifetime Workshop Investment',
    contentAr:
      'كل قطعة في صناديق العدة الكروم من OKHR معالجة حرارياً لمقاومة التآكل والانزلاق عند فك أصعب الصواميل، ومرتبة في حقائب مصفحة تسهل التنقل والتخزين الاحترافي.',
    contentEn:
      'Every socket and wrench in OKHR Chrome-Vanadium chests is heat-treated for high torque resistance and organized in armored workshop cases.',
    imageUrl:
      'https://lh3.googleusercontent.com/d/1tsU1WO5uahASQqUcYsZJSMiwVM614HeU=w1000',
    brand: 'OKHR',
    date: '2026-10-18',
    ctaLabelAr: 'تصفح أطقم العدة اليدوية',
    ctaLabelEn: 'Browse Hand Tool Kits',
    linkedModelCode: 'OK-HT964',
  },
];

export const INITIAL_BRAND_CONFIGS: BrandConfig[] = [
  {
    id: 'FALCONS',
    name: 'FALCONS TOOLS',
    taglineAr:
      'القوة الصناعية وماكينات اللحام والمعدات اللاسلكية · IGBT & 21V Brushless',
    taglineEn:
      'Heavy-Duty Welding Inverters & 21V Brushless Cordless Engineering',
    descriptionAr:
      'تمثل علامة Falcons Tools قمة الأداء في ماكينات اللحام الصناعية (MIG / TIG / MMA / Plasma Cut) والمعدات اللاسلكية والكهربائية الاحترافية. صممت محركاتها بدون فحمات (Brushless) وترانزستورات IGBT لتمنح كفاءة طاقة عالية وعمر تشغيل ممتد في أقسى ظروف الورش والمشاريع.',
    descriptionEn:
      'Falcons Tools represents the pinnacle of IGBT industrial welding inverters (MIG/TIG/MMA/Cut) and cordless brushless power tools engineered for high torque and continuous workshop duty.',
    seriesListAr: [
      'سلسلة ماكينات اللحام والقص الصناعية (MIG 250/271/315 · TIG 315 · Cut 121 · MMA 300–500F)',
      'سلسلة 21V Li-Ion الموحدة بدون فحمات (صواريخ جلخ، مناشير، فرد شد عذق، ومثاقب)',
      'سلسلة SDS-Plus & SDS-Max للتكسير والتثقيب الخرساني الثقيل والكمبريسرات',
    ],
    seriesListEn: [
      'IGBT Industrial Welding & Plasma Series (MIG 250/271/315 · TIG 315 · Cut 121 · MMA 500F)',
      'Unified 21V Brushless Li-Ion Cordless Platform (Grinders, Impact Wrenches, Saws)',
      'SDS-Plus & SDS-Max Heavy Concrete Demolition Hammers & Compressors',
    ],
    warrantyHighlightAr:
      'كفالة ذهبية شاملة لمدة سنة كاملة مع توفر كافة قطع التبديل الأصلية وصيانة الفروع',
    warrantyHighlightEn:
      '1-Year Full Gold Warranty with 100% genuine spare parts availability',
    countrySpecAr:
      'تصميم وهندسة خاصة بمعايير صناعية أوروبية لصالح شركة دُسُر التجارية',
    countrySpecEn:
      'Bespoke European-standard industrial specifications for Dussur Co.',
  },
  {
    id: 'OKHR',
    name: 'OKHR TOOLS',
    taglineAr:
      'الاعتمادية الصناعية والأطقم الهندسية المتكاملة · Cr-V & Heavy Duty Line',
    taglineEn:
      'Industrial Endurance, SDS Hammers & Master Chrome-Vanadium Tool Kits',
    descriptionAr:
      'تركز علامة OKHR Tools على المعدات الصناعية ذات الخدمة الشاقة، كومبريسات التكسير ومغاسل الضغط العالي، وأطقم العدد اليدوية المتكاملة المصنعة من فولاذ الكروم فاناديوم (Cr-V) المعالج حرارياً، بالإضافة إلى مستلزمات الأقفال والريش والدسكات الهندسية.',
    descriptionEn:
      'OKHR Tools specializes in continuous-duty industrial machinery, SDS hammers, high-pressure washers, heat-treated Chrome-Vanadium (Cr-V) tool kits, and security hardware.',
    seriesListAr: [
      'سلسلة أطقم الكروم فاناديوم المصفحة وصناديق العدة والمفاتيح الهندسية',
      'سلسلة كومبريسات SDS اوخر، ضواغط الهواء، ومغاسل الضغط العالي الطويلة',
      'سلسلة دسكات القص، ريش الستانلس، الأقفال المصفحة، وموازين الزئبق الاحترافية',
    ],
    seriesListEn: [
      'Armored Chrome-Vanadium Mechanics Chests, Hex & Torx Wrench Sets',
      'OKHR SDS Rotary Hammers, Air Compressors & High-Pressure Induction Washers',
      'Industrial Cutting Discs, Stainless Drill Bits, Locks & Precision Levels',
    ],
    warrantyHighlightAr:
      'ضمان مصنعي لمدة سنتين على الأطقم اليدوية وسنة على المعدات الكهربائية',
    warrantyHighlightEn:
      '2-Year Warranty on Cr-V Hand Tool Kits & 1-Year on Power Tools',
    countrySpecAr:
      'مطابقة للمواصفات القياسية الألمانية DIN-ISO للأدوات الميكانيكية والصناعية',
    countrySpecEn: 'Certified to DIN-ISO mechanical precision standards',
  },
];

export const INITIAL_BUNDLES: BundleOffer[] = [
  {
    id: 'bundle-welding-workshop',
    code: 'FL-WELD-PRO',
    brand: 'FALCONS',
    titleAr: 'حزمة ورشة الحدادة واللحام المتكاملة — FALCONS Industrial',
    titleEn: 'Falcons Master Welding & Metal Fabrication Combo',
    descriptionAr:
      'تضم ماكينة لحام ميج MIG 271 + ماكينة قص بلازما Cut 121 + صاروخ جلخ بطارية احترافي لتجهيز ورش الحدادة والإنشاءات المعدنية بالكامل.',
    descriptionEn:
      'Includes MIG 271 Synergic Welder + Cut 121 Plasma Cutter + Cordless Brushless Angle Grinder for complete metal fabrication.',
    includedModels: ['MIG-271', 'CUT-121', 'FL-AG134'],
    bundlePrice: 485,
    regularPrice: 548,
    badgeAr: 'توفير $63 · حزمة الورش الصناعية',
    badgeEn: 'Save $63 · Fabrication Pack',
  },
  {
    id: 'bundle-contractor-sds',
    code: 'DS-CIVIL-3X',
    brand: 'DUAL',
    titleAr: 'حزمة المقاول والإنشاءات الخرسانية — FALCONS × OKHR',
    titleEn: 'Civil Contractor SDS & Demolition Master Pack',
    descriptionAr:
      'تجمع مطرقة التخريم SDS اوخر + كومبريسة همر للتكسير الثقيل + فرد شد عذق لاسلكي 21V مع حقيبة عدة كروم متكاملة.',
    descriptionEn:
      'Combines OKHR SDS Rotary Hammer + Heavy Demolition Hammer + 21V Cordless Impact Wrench + Chrome Tool Chest.',
    includedModels: ['OK-SDS31', 'FL-DH382', 'FL-IW567', 'OK-HT964'],
    bundlePrice: 349,
    regularPrice: 411,
    badgeAr: 'توفير $62 · الأكثر طلباً للمقاولين',
    badgeEn: 'Save $62 · Contractor Best Seller',
  },
  {
    id: 'bundle-carwash-service',
    code: 'OK-SERVICE-PACK',
    brand: 'OKHR',
    titleAr: 'حزمة مراكز الصيانة والغسيل الاحترافية — OKHR & FALCONS',
    titleEn: 'Automotive Service & High-Pressure Wash Station Pack',
    descriptionAr:
      'تضم مغسلة ضغط عالي طويلة + ضاغط هواء كور هوا اوخر + مدفع فك إطارات شاحنات + مشحمة ذهبية وكريكو قنينة هيدروليكي.',
    descriptionEn:
      'Includes Long-Pump High-Pressure Washer + OKHR Air Compressor + Heavy Truck Impact Gun + Hydraulic Jack & Lubricator.',
    includedModels: ['OK-CP306', 'OK-CP277', 'FL-IW596'],
    bundlePrice: 389,
    regularPrice: 451,
    badgeAr: 'توفير $62 · تجهيز مراكز الخدمة',
    badgeEn: 'Save $62 · Auto Service Pack',
  },
];

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'welding-inverters',
    nameAr: 'ماكينات اللحام والقطع (MIG/TIG/MMA)',
    nameEn: 'Welding & Plasma Inverters',
    subtitleAr: 'ماكينات لحام إنفرتر ديجيتال وميج وتيغ وبلازما صناعية',
    subtitleEn: 'IGBT Digital MMA, MIG, TIG & Plasma Cutting Machines',
  },
  {
    id: 'drills-hammers',
    nameAr: 'مطارق التكسير والمثاقب (SDS)',
    nameEn: 'SDS Hammers & Drills',
    subtitleAr: 'كومبريسات تكسير ومثاقب تخريم خرساني وكهربائي ولاسلكي',
    subtitleEn: 'Concrete demolition hammers, SDS-Plus rotary & cordless drills',
  },
  {
    id: 'angle-grinders',
    nameAr: 'صواريخ الجلخ والحفافات',
    nameEn: 'Angle Grinders & Sanders',
    subtitleAr: 'صواريخ قص وجلخ وحفافات كهربائية وبطارية لجميع المقاسات',
    subtitleEn: 'Cordless & heavy-duty corded angle grinders and sanders',
  },
  {
    id: 'cordless-power',
    nameAr: 'مناشير ومعدات البطارية 21V',
    nameEn: 'Cordless Saws & 21V Tools',
    subtitleAr: 'مناشير ومقاطع ومقصات تقليم ورجاجات بلاط وشواحن ذكية',
    subtitleEn: 'Cordless chainsaws, circular saws, pruners & tile vibrators',
  },
  {
    id: 'impact-wrenches',
    nameAr: 'فرد شد عذق ومدافع الهواء',
    nameEn: 'Impact Wrenches & Drivers',
    subtitleAr: 'مفاتيح عزم صدمية لاسلكية ومدافع فك إطارات ومفكات إلكترونية',
    subtitleEn: 'High-torque brushless impact wrenches & truck air guns',
  },
  {
    id: 'compressors-pumps',
    nameAr: 'الكور والمغاسل والمضخات والمنفاخ',
    nameEn: 'Compressors, Washers & Pumps',
    subtitleAr: 'ضواغط هواء، مغاسل ضغط عالي، مضخات مازوت ومياه، ومنافيخ',
    subtitleEn: 'Air compressors, induction pressure washers, pumps & blowers',
  },
  {
    id: 'hand-tools-kits',
    nameAr: 'العدد اليدوية وصناديق الكروم',
    nameEn: 'Hand Tools & Chrome Kits',
    subtitleAr: 'صناديق عدة كروم فاناديوم، أطقم مفاتيح، موازين زئبق، وكريكو',
    subtitleEn: 'Chrome-Vanadium tool chests, hex/torx sets, levels & jacks',
  },
  {
    id: 'screws-fasteners',
    nameAr: 'الأقفال والدسكات والملحقات',
    nameEn: 'Locks, Discs & Accessories',
    subtitleAr: 'أقفال كهربائية ومصفحة، سلندرات، دسكات قص، وريش ستانلس',
    subtitleEn: 'Electric & armored locks, cylinders, cutting discs & drill bits',
  },
];

export const BRANCHES: BranchInfo[] = [
  {
    id: 'sarmada',
    cityAr: 'محافظة إدلب، سرمدا',
    cityEn: 'Idlib Governorate, Sarmada',
    addressAr: 'سرمدا — المقر الرئيسي وصالة العرض المركزية (تأسست 2014)',
    addressEn: 'Sarmada — Headquarters & Flagship Showroom (Est. 2014)',
    hoursAr: 'طيلة أيام الأسبوع (عدا يوم الجمعة) من 9:00 صباحاً حتى 9:00 مساءً',
    hoursEn: 'All week (except Friday) from 9:00 AM to 9:00 PM',
    phone: '+963 900 140 001',
    whatsapp: '963900140001',
    badgeAr: 'المقر الرئيسي · سرمدا',
    badgeEn: 'HQ Showroom · Sarmada',
    managerAr: 'إدارة المبيعات المركزية والجملة',
    managerEn: 'Central B2B & Retail Sales Desk',
  },
  {
    id: 'aleppo',
    cityAr: 'محافظة حلب، جادة الخندق',
    cityEn: 'Aleppo Governorate, Jadat Al-Khandaq',
    addressAr:
      'حلب — جادة الخندق، مركز مبيعات الجملة والتجزئة للمعدات الصناعية',
    addressEn: 'Aleppo — Jadat Al-Khandaq, B2B & Retail Industrial Hub',
    hoursAr: 'طيلة أيام الأسبوع (عدا يوم الجمعة) من 9:00 صباحاً حتى 9:00 مساءً',
    hoursEn: 'All week (except Friday) from 9:00 AM to 9:00 PM',
    phone: '+963 900 140 002',
    whatsapp: '963900140002',
    badgeAr: 'فرع حلب · جادة الخندق',
    badgeEn: 'Aleppo Branch · Al-Khandaq',
    managerAr: 'قسم مبيعات التجار والورش الصناعية',
    managerEn: 'Industrial Workshops & Dealers Desk',
  },
  {
    id: 'tartus',
    cityAr: 'محافظة طرطوس، الخريبات',
    cityEn: 'Tartus Governorate, Al-Khreibat',
    addressAr: 'طرطوس — الخريبات، صالة العرض ومركز التوزيع الساحلي',
    addressEn: 'Tartus — Al-Khreibat, Coastal Showroom & Distribution Center',
    hoursAr: 'طيلة أيام الأسبوع (عدا يوم الجمعة) من 9:00 صباحاً حتى 9:00 مساءً',
    hoursEn: 'All week (except Friday) from 9:00 AM to 9:00 PM',
    phone: '+963 900 140 003',
    whatsapp: '963900140003',
    badgeAr: 'فرع طرطوس · الخريبات',
    badgeEn: 'Tartus Branch · Al-Khreibat',
    managerAr: 'قسم التوزيع الساحلي والمشاريع',
    managerEn: 'Coastal Projects & Distribution',
  },
];

export const INITIAL_BRANCHES = BRANCHES;

export const INITIAL_TRACKED_ORDERS: TrackedOrder[] = [
  {
    id: 'trk-1042',
    trackingCode: 'DSR-2026-1042',
    customerName: 'م. سامر الحسن — شركة العمران للمقاولات الهندسية',
    customerPhone: '+963 944 000 111',
    branchId: 'aleppo',
    branchNameAr: 'فرع حلب · جادة الخندق',
    branchNameEn: 'Aleppo Branch · Jadat Al-Khandaq',
    destinationAr: 'حلب — المدينة الصناعية في الشيخ نجار',
    destinationEn: 'Aleppo — Sheikh Najjar Industrial City',
    orderMode: 'wholesale',
    createdAt: '2026-10-26',
    estimatedDeliveryAr: 'التسليم المجدول: خلال 24 ساعة (قيد الشحن اللوجستي)',
    estimatedDeliveryEn: 'Scheduled Delivery: Within 24 Hours (In Transit)',
    currentStage: 4,
    notesAr:
      'تم فحص واختبار كافة ماكينات اللحام ومطارق SDS هندسياً وإرفاق شهادات الضمان الذهبي المختومة.',
    notesEn:
      'All welding inverters and SDS hammers have passed factory QC inspection with stamped 12-month warranty certificates.',
    totalAmount: 1420,
    items: [
      {
        modelCode: 'MIG-271',
        brand: 'FALCONS',
        nameAr: 'ماكينة لحام ميج صناعية ديجيتال موديل MIG 271',
        nameEn: 'Falcons Industrial Synergic MIG Welder MIG 271',
        quantity: 3,
        unitPrice: 225,
        warrantyCode: 'WR-FL-2026-991A',
      },
      {
        modelCode: 'OK-SDS31',
        brand: 'OKHR',
        nameAr: 'مطرقة تكسير وتثقيب SDS احترافية اوخر',
        nameEn: 'OKHR Heavy-Duty SDS Rotary Hammer',
        quantity: 5,
        unitPrice: 88,
        warrantyCode: 'WR-OK-2026-442B',
      },
      {
        modelCode: 'OK-HT964',
        brand: 'OKHR',
        nameAr: 'صندوق عدة كروم فاناديوم متكامل اوخر',
        nameEn: 'OKHR Chrome-Vanadium Master Mechanics Chest',
        quantity: 3,
        unitPrice: 92,
        warrantyCode: 'WR-OK-2026-815C',
      },
    ],
  },
  {
    id: 'trk-8819',
    trackingCode: 'DSR-2026-8819',
    customerName: 'ورشة النخبة للحدادة والإنشاءات المعدنية',
    customerPhone: '+963 933 210 550',
    branchId: 'sarmada',
    branchNameAr: 'المقر الرئيسي · سرمدا (إدلب)',
    branchNameEn: 'HQ Showroom · Sarmada (Idlib)',
    destinationAr: 'إدلب — المنطقة الصناعية في سرمدا',
    destinationEn: 'Idlib — Sarmada Industrial Zone',
    orderMode: 'retail',
    createdAt: '2026-10-20',
    estimatedDeliveryAr: 'تم التسليم بنجاح وتفعيل الكفالة الذهبية لمدة 12 شهراً',
    estimatedDeliveryEn: 'Delivered Successfully — 12-Month Gold Warranty Active',
    currentStage: 5,
    notesAr:
      'تم تسليم المعدات للمهندس المسؤول وتفعيل الضمان الإلكتروني لقطع الغيار والصيانة.',
    notesEn:
      'Hardware delivered and digital 12-month warranty activated at Sarmada HQ.',
    totalAmount: 485,
    items: [
      {
        modelCode: 'CUT-121',
        brand: 'FALCONS',
        nameAr: 'ماكينة قص بلازما صناعية احترافية موديل Cut 121',
        nameEn: 'Falcons Industrial Plasma Cutter Cut 121',
        quantity: 1,
        unitPrice: 295,
        warrantyCode: 'WR-FL-2026-701X',
      },
      {
        modelCode: 'MIG-250',
        brand: 'FALCONS',
        nameAr: 'ماكينة لحام ميج صناعية موديل MIG 250',
        nameEn: 'Falcons Industrial MIG 250 Inverter',
        quantity: 1,
        unitPrice: 190,
        warrantyCode: 'WR-FL-2026-702X',
      },
    ],
  },
  {
    id: 'trk-5091',
    trackingCode: 'DSR-2026-5091',
    customerName: 'مؤسسة الساحل للتجهيزات الصناعية',
    customerPhone: '+963 988 400 772',
    branchId: 'tartus',
    branchNameAr: 'فرع طرطوس · الخريبات',
    branchNameEn: 'Tartus Branch · Al-Khreibat',
    destinationAr: 'طرطوس — المنطقة الحرة والمرفأ',
    destinationEn: 'Tartus — Free Zone & Coastal Industrial District',
    orderMode: 'wholesale',
    createdAt: '2026-10-28',
    estimatedDeliveryAr: 'جاري التجهيز والتغليف المصفح في مستودع الخريبات',
    estimatedDeliveryEn: 'Armored Pallet Packaging in Progress at Tartus Hub',
    currentStage: 3,
    notesAr:
      'الطلبية في مرحلة التغليف المصفح على طبالي خشبية استعداداً للانطلاق صباح الغد.',
    notesEn:
      'Order is undergoing palletized packaging for scheduled morning dispatch.',
    totalAmount: 960,
    items: [
      {
        modelCode: 'OK-CP306',
        brand: 'OKHR',
        nameAr: 'مغسلة ضغط عالي صناعية طويلة اوخر',
        nameEn: 'OKHR Long-Pump High-Pressure Induction Washer',
        quantity: 4,
        unitPrice: 155,
        warrantyCode: 'WR-OK-2026-319M',
      },
      {
        modelCode: 'FL-IW596',
        brand: 'FALCONS',
        nameAr: 'فرد شد عذق لاسلكي فالكونز عالي العزم',
        nameEn: 'Falcons High-Torque Cordless Impact Wrench',
        quantity: 4,
        unitPrice: 85,
        warrantyCode: 'WR-FL-2026-320M',
      },
    ],
  },
];

// All 652 individual products imported 1-to-1 from the user's Google Drive folder (1 image per product)
export const INITIAL_PRODUCTS: Product[] = DRIVE_FOLDER_PRODUCTS;

