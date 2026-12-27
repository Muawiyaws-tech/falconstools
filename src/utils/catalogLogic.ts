import {
  BranchInfo,
  BrandId,
  CartItem,
  CategoryId,
  Language,
  OrderMode,
  Product,
} from '../types/catalog';

export interface CatalogFilterCriteria {
  brand: 'ALL' | BrandId;
  categoryId: 'ALL' | CategoryId;
  searchQuery: string;
  onlyInStock: boolean;
  onlyOffers?: boolean;
  sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'discount';
}

export function filterProducts(
  products: Product[],
  criteria: CatalogFilterCriteria
): Product[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (criteria.brand !== 'ALL' && product.brand !== criteria.brand) {
      return false;
    }
    if (
      criteria.categoryId !== 'ALL' &&
      product.categoryId !== criteria.categoryId
    ) {
      return false;
    }
    if (criteria.onlyInStock && !product.inStock) {
      return false;
    }
    if (criteria.onlyOffers && !product.isOffer && !product.originalPrice) {
      return false;
    }
    if (!query) {
      return true;
    }

    const haystack = [
      product.modelCode,
      product.brand,
      product.nameAr,
      product.nameEn,
      product.descriptionAr,
      product.descriptionEn,
      ...product.quickSpecs,
      product.technicalSpecs?.voltage || '',
      product.technicalSpecs?.powerOrTorque || '',
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });

  if (criteria.sortBy === 'price-asc') {
    return [...filtered].sort((a, b) => a.retailPrice - b.retailPrice);
  }
  if (criteria.sortBy === 'price-desc') {
    return [...filtered].sort((a, b) => b.retailPrice - a.retailPrice);
  }
  if (criteria.sortBy === 'discount') {
    return [...filtered].sort(
      (a, b) =>
        calculateDiscountPercent(b.retailPrice, b.originalPrice) -
        calculateDiscountPercent(a.retailPrice, a.originalPrice)
    );
  }
  // Default order: the PDF index order (section, then card), then the
  // unavailable Drive items, which have no PDF position, in their own order.
  return [...filtered].sort((a, b) => pdfOrderKey(a.id) - pdfOrderKey(b.id));
}

/**
 * PDF products have ids like `pdf-SS-NNN` (section, card). Their numeric key
 * follows the PDF index. Any other product sorts after all PDF products;
 * the sort is stable, so those keep their original order.
 */
export function pdfOrderKey(id: string): number {
  const m = /^pdf-(\d{2})-(\d{3})$/.exec(id);
  if (!m) return Number.MAX_SAFE_INTEGER;
  return Number(m[1]) * 1000 + Number(m[2]);
}

export function calculateDiscountPercent(
  retailPrice: number,
  originalPrice?: number
): number {
  if (!originalPrice || originalPrice <= retailPrice || originalPrice <= 0) {
    return 0;
  }
  return Math.round(((originalPrice - retailPrice) / originalPrice) * 100);
}

/**
 * Extracts a Google Drive File ID from a shared link or raw ID and returns a
 * direct displayable image URL.
 */
export function extractDriveFileIdFromUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match /file/d/<ID> or /d/<ID>
  const fileDMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (fileDMatch) return fileDMatch[1];

  // Match ?id=<ID> or &id=<ID>
  const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (queryIdMatch) return queryIdMatch[1];

  // If raw file ID string
  if (/^[a-zA-Z0-9_-]{18,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export function convertDriveLinkToImageUrl(input: string): string {
  const fileId = extractDriveFileIdFromUrl(input);
  if (fileId) {
    return `https://lh3.googleusercontent.com/d/${fileId}=w1000`;
  }
  return input.trim();
}

export interface WholesaleTierPrices {
  tier15Price: number;
  tier20Price: number;
}

/**
 * Computes the two official Dussur B2B wholesale dealer price tiers:
 * - Standard Dealer Tier: 15% discount off retail
 * - Bulk / Major Dealer Tier: 20% discount off retail (10+ pcs or bulk orders)
 */
export function calculateWholesaleTierPrices(
  retailPrice: number
): WholesaleTierPrices {
  const safePrice = Number.isFinite(retailPrice) && retailPrice > 0 ? retailPrice : 0;
  return {
    tier15Price: Number((safePrice * 0.85).toFixed(2)),
    tier20Price: Number((safePrice * 0.8).toFixed(2)),
  };
}

export interface CartTotals {
  totalItems: number;
  distinctProducts: number;
  estimatedRetailTotal: number;
  estimatedWholesaleDiscountPercent: number;
  estimatedWholesaleTotal: number;
  wholesale15Total: number;
  wholesale20Total: number;
}

export function calculateCartTotals(
  cartItems: CartItem[],
  products: Product[],
  orderMode: OrderMode
): CartTotals {
  let totalItems = 0;
  let estimatedRetailTotal = 0;

  for (const item of cartItems) {
    if (item.quantity <= 0) continue;
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;

    totalItems += item.quantity;
    estimatedRetailTotal += product.retailPrice * item.quantity;
  }

  const wholesale15Total = Number((estimatedRetailTotal * 0.85).toFixed(2));
  const wholesale20Total = Number((estimatedRetailTotal * 0.8).toFixed(2));

  // Official B2B dealer wholesale discount tiers:
  // 15% off for standard dealer orders, 20% off for bulk dealer orders (10+ units or $1,000+)
  const discountPercent =
    orderMode === 'wholesale'
      ? totalItems >= 10 || estimatedRetailTotal >= 1000
        ? 20
        : 15
      : 0;
  const estimatedWholesaleTotal = Number(
    (estimatedRetailTotal * (1 - discountPercent / 100)).toFixed(2)
  );

  return {
    totalItems,
    distinctProducts: cartItems.filter((i) => i.quantity > 0).length,
    estimatedRetailTotal,
    estimatedWholesaleDiscountPercent: discountPercent,
    estimatedWholesaleTotal,
    wholesale15Total,
    wholesale20Total,
  };
}

export interface WhatsAppMessageParams {
  items: CartItem[];
  products: Product[];
  orderMode: OrderMode;
  branch: BranchInfo;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  lang: Language;
}

export function generateWhatsAppMessage(params: WhatsAppMessageParams): string {
  const {
    items,
    products,
    orderMode,
    branch,
    customerName,
    customerPhone,
    notes,
    lang,
  } = params;

  const totals = calculateCartTotals(items, products, orderMode);
  const activeMultiplier = 1 - totals.estimatedWholesaleDiscountPercent / 100;

  if (lang === 'ar') {
    const header =
      orderMode === 'wholesale'
        ? `🏛️ *طلب تسعيرة جملة للتجار (خصم ${totals.estimatedWholesaleDiscountPercent}%) — متجر دُسُر (Dussur Store)*`
        : '🛍️ *طلب شراء جديد — متجر دُسُر (Dussur Store)*';

    const lines = items
      .map((item, idx) => {
        const p = products.find((prod) => prod.id === item.productId);
        if (!p) return null;
        const unitWholesale = Number((p.retailPrice * activeMultiplier).toFixed(2));
        const linePrice =
          orderMode === 'wholesale'
            ? `(سعر التاجر بخصم ${totals.estimatedWholesaleDiscountPercent}%: $${unitWholesale}/قطعة · الإجمالي $${Number((unitWholesale * item.quantity).toFixed(2))})`
            : `$${p.retailPrice * item.quantity}`;
        return `${idx + 1}. *${p.nameAr}* [${p.brand} - موديل: ${p.modelCode}] × الكمية: ${item.quantity} ${linePrice}`;
      })
      .filter(Boolean)
      .join('\n');

    const summary =
      orderMode === 'wholesale'
        ? `📦 إجمالي القطع المطلوبة للجملة: ${totals.totalItems} قطعة\n🏷️ شريحة خصم التجار المطبّقة: *خصم ${totals.estimatedWholesaleDiscountPercent}%* (متاح خصم 15% للتجار و 20% للجملة الكبرى 10+ قطع)\n💰 السعر الصافي للجملة بعد الخصم: *$${totals.estimatedWholesaleTotal} USD* (بدلاً من $${totals.estimatedRetailTotal})`
        : `💳 الإجمالي المطلوب: *$${totals.estimatedRetailTotal}* (${totals.totalItems} قطعة)`;

    const branchLine = `📍 الفرع المختار: ${branch.cityAr}`;
    const customerLine = customerName
      ? `👤 الاسم / الشركة: ${customerName}${customerPhone ? ` (${customerPhone})` : ''}`
      : '';
    const notesLine = notes ? `📝 ملاحظات: ${notes}` : '';

    return [header, '', lines, '', summary, branchLine, customerLine, notesLine]
      .filter((s) => s !== '')
      .join('\n');
  } else {
    const header =
      orderMode === 'wholesale'
        ? `🏛️ *B2B Wholesale Quote Request (${totals.estimatedWholesaleDiscountPercent}% Dealer Discount) — Dussur Store*`
        : '🛍️ *New Retail Order — Dussur Store*';

    const lines = items
      .map((item, idx) => {
        const p = products.find((prod) => prod.id === item.productId);
        if (!p) return null;
        const unitWholesale = Number((p.retailPrice * activeMultiplier).toFixed(2));
        const linePrice =
          orderMode === 'wholesale'
            ? `(Dealer -${totals.estimatedWholesaleDiscountPercent}%: $${unitWholesale}/pc · Subtotal $${Number((unitWholesale * item.quantity).toFixed(2))})`
            : `$${p.retailPrice * item.quantity}`;
        return `${idx + 1}. *${p.nameEn}* [${p.brand} - Model: ${p.modelCode}] × Qty: ${item.quantity} ${linePrice}`;
      })
      .filter(Boolean)
      .join('\n');

    const summary =
      orderMode === 'wholesale'
        ? `📦 Total Wholesale Units: ${totals.totalItems}\n🏷️ Active B2B Dealer Tier: *${totals.estimatedWholesaleDiscountPercent}% OFF* (15% Dealer / 20% Bulk 10+ pcs)\n💰 Estimated Net Wholesale Total: *$${totals.estimatedWholesaleTotal} USD* (Retail Ref: $${totals.estimatedRetailTotal})`
        : `💳 Order Total: *$${totals.estimatedRetailTotal}* (${totals.totalItems} units)`;

    const branchLine = `📍 Selected Branch: ${branch.cityEn}`;
    const customerLine = customerName
      ? `👤 Customer / Company: ${customerName}${customerPhone ? ` (${customerPhone})` : ''}`
      : '';
    const notesLine = notes ? `📝 Notes: ${notes}` : '';

    return [header, '', lines, '', summary, branchLine, customerLine, notesLine]
      .filter((s) => s !== '')
      .join('\n');
  }
}

export function parseOneLineFallback(rawText: string): Omit<Product, 'id'> {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  // Detect brand
  const isOkhr =
    lower.includes('okhr') ||
    text.includes('اوكر') ||
    text.includes('أوكر') ||
    text.includes('أوخر');
  const brand: BrandId = isOkhr ? 'OKHR' : 'FALCONS';

  // Detect category & illustration
  let categoryId: CategoryId = 'cordless-power';
  let illustrationType: Product['illustrationType'] = 'cordless-drill';

  if (
    text.includes('صاروخ') ||
    text.includes('جلخ') ||
    lower.includes('grinder')
  ) {
    categoryId = 'angle-grinders';
    illustrationType = 'grinder-cordless';
  } else if (
    text.includes('تكسير') ||
    text.includes('كومبريسة') ||
    lower.includes('sds') ||
    lower.includes('hammer')
  ) {
    categoryId = 'drills-hammers';
    illustrationType = 'rotary-hammer';
  } else if (
    text.includes('عذق') ||
    text.includes('مفك') ||
    lower.includes('impact') ||
    lower.includes('wrench')
  ) {
    categoryId = 'impact-wrenches';
    illustrationType = 'impact-wrench';
  } else if (
    text.includes('طقم') ||
    text.includes('يدوية') ||
    lower.includes('kit')
  ) {
    categoryId = 'hand-tools-kits';
    illustrationType = 'tool-kit';
  } else if (
    text.includes('براغي') ||
    text.includes('تثبيت') ||
    lower.includes('screw')
  ) {
    categoryId = 'screws-fasteners';
    illustrationType = 'fasteners-box';
  }

  // Extract price if mentioned
  const priceMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:دولار|\$|usd)/i);
  const retailPrice = priceMatch ? Number(priceMatch[1]) : 55;

  // Extract voltage if mentioned
  const voltMatch = text.match(/(\d+)\s*(?:فولت|v|volt)/i);
  const voltage = voltMatch ? `${voltMatch[1]}V Li-Ion` : '21V Li-Ion';

  // Extract model code if alphanumeric code present, else generate
  const codeMatch = text.match(/\b([A-Z]{2,3}-?\d{2,4}[A-Z]?)\b/i);
  const modelCode = codeMatch
    ? codeMatch[1].toUpperCase()
    : `${brand === 'FALCONS' ? 'FL' : 'OK'}-${Math.floor(100 + (text.length * 17) % 890)}X`;

  const isBrushless =
    text.includes('بدون فحمات') ||
    text.includes('براشلس') ||
    lower.includes('brushless');

  const cleanTitleAr =
    text
      .replace(/السعر\s*\d+\s*(?:دولار|\$)?/gi, '')
      .replace(/\s+/g, ' ')
      .trim() || `معدة هندسية احترافية ${brand}`;

  return {
    modelCode,
    brand,
    categoryId,
    nameAr: cleanTitleAr,
    nameEn: `${brand} Professional ${isBrushless ? 'Brushless ' : ''}Engineering Tool ${modelCode}`,
    descriptionAr: `${cleanTitleAr} — مصمم وفق أعلى معايير الاعتمادية الهندسية من ${brand} Tools لتلبية احتياجات المهندسين والفنيين المحترفين في المشاريع الشاقة.`,
    descriptionEn: `Engineered by ${brand} Tools for high-durability professional contracting and precision industrial performance.`,
    retailPrice,
    wholesaleMinQty: 5,
    inStock: true,
    quickSpecs: [
      voltage,
      isBrushless ? 'Brushless' : 'Heavy-Duty',
      'Pro Series',
      '1-Year Warranty',
    ],
    technicalSpecs: {
      voltage,
      powerOrTorque: isBrushless
        ? 'Brushless High-Efficiency Motor'
        : 'Industrial Copper Motor',
      rpm: '0–2,400 RPM',
      weight: '1.9 kg',
      warrantyAr: 'كفالة ذهبية لمدة سنة كاملة',
      warrantyEn: '1-Year Gold Warranty',
    },
    illustrationType,
    featured: true,
  };
}

export function exportCatalogToCSV(products: Product[]): string {
  const headers = [
    'modelCode',
    'brand',
    'categoryId',
    'nameAr',
    'nameEn',
    'retailPrice',
    'originalPrice',
    'isOffer',
    'wholesaleMinQty',
    'inStock',
    'voltage',
    'rpm',
  ];

  const escapeCell = (val: string | number | boolean | undefined) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = products.map((p) =>
    [
      p.modelCode,
      p.brand,
      p.categoryId,
      p.nameAr,
      p.nameEn,
      p.retailPrice,
      p.originalPrice || '',
      p.isOffer ? 'true' : 'false',
      p.wholesaleMinQty,
      p.inStock ? 'true' : 'false',
      p.technicalSpecs?.voltage || '',
      p.technicalSpecs?.rpm || '',
    ]
      .map(escapeCell)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export interface GovernorateLogisticsInfo {
  id: string;
  nameAr: string;
  nameEn: string;
  nearestBranchId: 'sarmada' | 'aleppo' | 'tartus';
  distanceKm: number;
  etaAr: string;
  etaEn: string;
  dispatchTypeAr: string;
  dispatchTypeEn: string;
  svgX: number;
  svgY: number;
}

export const SYRIAN_GOVERNORATES_LOGISTICS: GovernorateLogisticsInfo[] = [
  {
    id: 'idlib-sarmada',
    nameAr: 'إدلب · سرمدا (المقر الرئيسي)',
    nameEn: 'Idlib · Sarmada (HQ)',
    nearestBranchId: 'sarmada',
    distanceKm: 0,
    etaAr: 'تسليم فوري من المقر الرئيسي (خلال ساعتين)',
    etaEn: 'Instant HQ Pickup / 2-Hour Dispatch',
    dispatchTypeAr: 'مركز رئيسي ومستودع مركزي',
    dispatchTypeEn: 'Central Flagship Warehouse',
    svgX: 206,
    svgY: 178,
  },
  {
    id: 'aleppo',
    nameAr: 'حلب · جادة الخندق والشيخ نجار',
    nameEn: 'Aleppo · Al-Khandaq & Sheikh Najjar',
    nearestBranchId: 'aleppo',
    distanceKm: 0,
    etaAr: 'تسليم فوري من فرع حلب (خلال ساعتين)',
    etaEn: 'Instant Aleppo Branch Dispatch (2 Hours)',
    dispatchTypeAr: 'فرع رئيسي وصالة عرض صناعية',
    dispatchTypeEn: 'Direct Branch & B2B Hub',
    svgX: 254,
    svgY: 168,
  },
  {
    id: 'tartus',
    nameAr: 'طرطوس · المنطقة الصناعية الخريبات',
    nameEn: 'Tartus · Al-Khreibat Industrial Zone',
    nearestBranchId: 'tartus',
    distanceKm: 0,
    etaAr: 'تسليم فوري من فرع طرطوس الساحلي (خلال ساعتين)',
    etaEn: 'Instant Tartus Coastal Hub Dispatch',
    dispatchTypeAr: 'فرع رئيسي ومركز توزيع ساحلي',
    dispatchTypeEn: 'Coastal Showroom & Distribution Hub',
    svgX: 142,
    svgY: 297,
  },
  {
    id: 'latakia',
    nameAr: 'اللاذقية · الساحل السوري',
    nameEn: 'Latakia · Syrian Coast',
    nearestBranchId: 'tartus',
    distanceKm: 88,
    etaAr: 'توريد لوجستي سريع خلال 6 – 12 ساعة',
    etaEn: 'Rapid Coastal Dispatch (6–12 Hours)',
    dispatchTypeAr: 'خط إمداد مباشر من فرع طرطوس أو سرمدا',
    dispatchTypeEn: 'Direct Corridor via Tartus Hub',
    svgX: 135,
    svgY: 238,
  },
  {
    id: 'hama',
    nameAr: 'حماة · المنطقة الوسطى',
    nameEn: 'Hama · Central Region',
    nearestBranchId: 'sarmada',
    distanceKm: 115,
    etaAr: 'شحن مؤمّن خلال 12 – 24 ساعة',
    etaEn: 'Insured Regional Freight (12–24 Hours)',
    dispatchTypeAr: 'خط إمداد المحور الأوسط من سرمدا',
    dispatchTypeEn: 'Central Highway Logistics Line',
    svgX: 214,
    svgY: 274,
  },
  {
    id: 'homs',
    nameAr: 'حمص · المدينة الصناعية بحسياء وتدمر',
    nameEn: 'Homs · Hisyah Industrial City & Palmyra',
    nearestBranchId: 'tartus',
    distanceKm: 95,
    etaAr: 'توريد منتظم خلال 12 – 24 ساعة',
    etaEn: 'Scheduled Industrial Freight (12–24 Hours)',
    dispatchTypeAr: 'تغطية مباشرة من فرع طرطوس',
    dispatchTypeEn: 'Served via Tartus Distribution Hub',
    svgX: 222,
    svgY: 314,
  },
  {
    id: 'damascus',
    nameAr: 'دمشق · العاصمة والأسواق التجارية',
    nameEn: 'Damascus · Capital & Commercial Markets',
    nearestBranchId: 'tartus',
    distanceKm: 245,
    etaAr: 'شحن تجاري للمشاريع والتجار خلال 24 – 36 ساعة',
    etaEn: 'B2B Commercial Transport (24–36 Hours)',
    dispatchTypeAr: 'شحن مركزي مؤمّن للمقاولين والتجار',
    dispatchTypeEn: 'Insured B2B Fleet Dispatch',
    svgX: 173,
    svgY: 424,
  },
  {
    id: 'rif-dimashq',
    nameAr: 'ريف دمشق · عدرا الصناعية والقلمون',
    nameEn: 'Rif Dimashq · Adra Industrial City',
    nearestBranchId: 'tartus',
    distanceKm: 235,
    etaAr: 'توريد مستودعات وورش خلال 24 – 36 ساعة',
    etaEn: 'Industrial Warehouse Freight (24–36 Hours)',
    dispatchTypeAr: 'خط شحن مباشر لمدينة عدرا الصناعية',
    dispatchTypeEn: 'Direct Line to Adra Industrial Zone',
    svgX: 218,
    svgY: 412,
  },
  {
    id: 'quneitra',
    nameAr: 'القنيطرة · الجولان السوري',
    nameEn: 'Quneitra · Syrian Golan',
    nearestBranchId: 'tartus',
    distanceKm: 295,
    etaAr: 'توريد تجاري خلال 24 – 48 ساعة',
    etaEn: 'Southern Logistics Line (24–48 Hours)',
    dispatchTypeAr: 'شحن مؤمّن عبر المحور الجنوبي',
    dispatchTypeEn: 'Insured Southern Corridor Freight',
    svgX: 136,
    svgY: 458,
  },
  {
    id: 'daraa',
    nameAr: 'درعا · سهل حوران والمنطقة الجنوبية',
    nameEn: 'Daraa · Hauran Southern Region',
    nearestBranchId: 'tartus',
    distanceKm: 335,
    etaAr: 'شحن تجاري للمعارض والمشاريع خلال 24 – 48 ساعة',
    etaEn: 'Southern Commercial Freight (24–48 Hours)',
    dispatchTypeAr: 'خط إمداد الجنوب للتجار والمقاولين',
    dispatchTypeEn: 'Southern B2B Distribution Line',
    svgX: 159,
    svgY: 504,
  },
  {
    id: 'suwayda',
    nameAr: 'السويداء · جبل العرب',
    nameEn: 'As-Suwayda · Southern Highlands',
    nearestBranchId: 'tartus',
    distanceKm: 345,
    etaAr: 'توريد جملة وورش خلال 24 – 48 ساعة',
    etaEn: 'Scheduled Southern Freight (24–48 Hours)',
    dispatchTypeAr: 'توزيع منتظم لتجار ومشاريع السويداء',
    dispatchTypeEn: 'Regular B2B Freight to As-Suwayda',
    svgX: 202,
    svgY: 496,
  },
  {
    id: 'raqqa',
    nameAr: 'الرقة · حوض الفرات',
    nameEn: 'Raqqa · Euphrates Basin',
    nearestBranchId: 'aleppo',
    distanceKm: 165,
    etaAr: 'شحن جملة ومشاريع خلال 18 – 30 ساعة',
    etaEn: 'Euphrates Corridor Freight (18–30 Hours)',
    dispatchTypeAr: 'خط إمداد الفرات المباشر من فرع حلب',
    dispatchTypeEn: 'Direct Euphrates Line via Aleppo Hub',
    svgX: 395,
    svgY: 199,
  },
  {
    id: 'deir-ez-zor',
    nameAr: 'دير الزور · المنطقة الشرقية',
    nameEn: 'Deir ez-Zor · Eastern Region',
    nearestBranchId: 'aleppo',
    distanceKm: 310,
    etaAr: 'شحن جملة ومشاريع خلال 24 – 48 ساعة',
    etaEn: 'East Corridor Freight (24–48 Hours)',
    dispatchTypeAr: 'خط إمداد الشرق عبر فرع حلب',
    dispatchTypeEn: 'Eastern Supply Line via Aleppo Hub',
    svgX: 487,
    svgY: 256,
  },
  {
    id: 'hasakah',
    nameAr: 'الحسكة والقامشلي · الجزيرة السورية',
    nameEn: 'Al-Hasakah & Qamishli · Al-Jazira',
    nearestBranchId: 'aleppo',
    distanceKm: 365,
    etaAr: 'شحن جملة ومقاولات خلال 30 – 48 ساعة',
    etaEn: 'Northeast B2B Freight (30–48 Hours)',
    dispatchTypeAr: 'خط إمداد الجزيرة عبر فرع حلب',
    dispatchTypeEn: 'Al-Jazira Supply Corridor via Aleppo',
    svgX: 545,
    svgY: 146,
  },
];

export function estimateGovernorateDispatch(
  governorateId: string,
  branches: BranchInfo[]
): {
  governorate: GovernorateLogisticsInfo;
  dispatchBranch: BranchInfo;
} {
  const normalizedId =
    governorateId === 'eastern-region' ? 'deir-ez-zor' : governorateId;
  const gov =
    SYRIAN_GOVERNORATES_LOGISTICS.find((g) => g.id === normalizedId) ||
    SYRIAN_GOVERNORATES_LOGISTICS[0];
  const branch =
    branches.find((b) => b.id === gov.nearestBranchId) || branches[0];
  return {
    governorate: gov,
    dispatchBranch: branch,
  };
}

export interface EngineeringScrollHotspot {
  id: string;
  xPercent: number;
  yPercent: number;
  titleAr: string;
  titleEn: string;
  specValue: string;
  detailAr: string;
  detailEn: string;
}

export interface EngineeringScrollStage {
  id: string;
  index: number;
  code: string;
  badgeAr: string;
  badgeEn: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  brandFocus: BrandId | 'BOTH';
  targetRpm: number;
  targetTorqueNm: number;
  efficiencyPct: number;
  coreTempC: number;
  explodedSpreadPx: number;
  gearRotationDeg: number;
  hotspots: EngineeringScrollHotspot[];
}

export const ENGINEERING_SCROLL_STAGES: EngineeringScrollStage[] = [
  {
    id: 'armor-chassis',
    index: 0,
    code: 'STAGE 01',
    badgeAr: 'المرحلة 01 · الدرع الهيكلي المصفح',
    badgeEn: 'STAGE 01 · ARMORED INDUSTRIAL CHASSIS',
    titleAr: 'هيكل هندسي مصفح مقاوم للصدمات والغبار الصناعي IP54',
    titleEn: 'IP54 Armored Polyamide & Magnesium Alloy Gearbox Housing',
    subtitleAr:
      'حرك عجلة الماوس (Scroll) لتفكيك الطبقات الهندسية: يبدأ التصميم من الغلاف الخارجي المقوى بالألياف الزجاجية ورأس التروس المعدني المصبوب لتحمل أقسى ظروف الورش والمشاريع.',
    subtitleEn:
      'Scroll with your mouse wheel to explode the architectural layers: starting with the glass-fiber reinforced chassis and die-cast magnesium gear housing.',
    brandFocus: 'OKHR',
    targetRpm: 1850,
    targetTorqueNm: 145,
    efficiencyPct: 92,
    coreTempC: 34,
    explodedSpreadPx: 0,
    gearRotationDeg: 0,
    hotspots: [
      {
        id: 'hs-gearbox',
        xPercent: 28,
        yPercent: 36,
        titleAr: 'رأس تروس فولاذي Cr-V',
        titleEn: 'Cr-V Alloy Gearbox',
        specValue: 'HRC 58-62',
        detailAr: 'تروس معالجة حرارياً لتحمل عزم الدوران العالي والارتداد الميكانيكي.',
        detailEn: 'Heat-treated planetary gears built for extreme high-torque loads.',
      },
      {
        id: 'hs-grip',
        xPercent: 72,
        yPercent: 68,
        titleAr: 'عزل اهتزازي مزدوج',
        titleEn: 'Dual Anti-Vibration Grip',
        specValue: 'IP54 SEALED',
        detailAr: 'مقبض هندسي متوازن يقلل إجهاد المعصم بنسبة 40% أثناء العمل المستمر.',
        detailEn: 'Ergonomic balanced grip reducing operator fatigue by 40%.',
      },
    ],
  },
  {
    id: 'brushless-stator',
    index: 1,
    code: 'STAGE 02',
    badgeAr: 'المرحلة 02 · محرك البرشلس النحاسي',
    badgeEn: 'STAGE 02 · 99.9% PURE COPPER BRUSHLESS CORE',
    titleAr: 'قلب كهرومغناطيسي بدون فحمات (Brushless) بملفات نحاسية نقية 99.9%',
    titleEn: 'Zero-Friction Brushless Stator with 99.9% Pure Copper Windings',
    subtitleAr:
      'مع استمرار التمرير، تنفصل طبقات المحرك لتكشف عن الملفات النحاسية عالية الكثافة والمغناطيس الدائم الذي يلغي الاحتكاك الكربوني ويرفع الكفاءة الميكانيكية.',
    subtitleEn:
      'As you scroll deeper, the stator assembly separates to reveal high-density copper windings and neodymium rotors that eliminate carbon brush wear.',
    brandFocus: 'FALCONS',
    targetRpm: 4200,
    targetTorqueNm: 320,
    efficiencyPct: 96.4,
    coreTempC: 41,
    explodedSpreadPx: 28,
    gearRotationDeg: 120,
    hotspots: [
      {
        id: 'hs-stator',
        xPercent: 48,
        yPercent: 45,
        titleAr: 'ملفات نحاس نقي 99.9%',
        titleEn: '99.9% Copper Stator',
        specValue: '220°C CLASS-H',
        detailAr: 'عزل حراري من الفئة H يتحمل درجات الحرارة العالية دون هبوط في العزم.',
        detailEn: 'Class-H thermal insulation prevents power drop under continuous load.',
      },
      {
        id: 'hs-rotor',
        xPercent: 62,
        yPercent: 32,
        titleAr: 'عمود دوران نيوديميوم',
        titleEn: 'Neodymium Magnetic Rotor',
        specValue: 'ZERO SPARK',
        detailAr: 'دوران مغناطيسي متزامن بدون شرارات أو تآكل ميكانيكي.',
        detailEn: 'Synchronous magnetic rotation with zero spark and extended lifespan.',
      },
    ],
  },
  {
    id: 'igbt-inverter',
    index: 2,
    code: 'STAGE 03',
    badgeAr: 'المرحلة 03 · منظومة IGBT والطاقة الذكية',
    badgeEn: 'STAGE 03 · IGBT DIGITAL INVERTER & 21V MATRIX',
    titleAr: 'معالج التحكم الرقمي IGBT ومنظومة البطارية الذكية 21V',
    titleEn: '40kHz IGBT Digital Inverter & Smart BMS 21V Lithium Matrix',
    subtitleAr:
      'في المرحلة الثالثة من التمرير، يظهر العقل الإلكتروني للمعدة: ترانزستورات IGBT عالية التردد وشريحة حماية البطارية (BMS) التي تضبط التيار لحظياً.',
    subtitleEn:
      'Stage 3 reveals the electronic brain: 40kHz IGBT power modules and intelligent BMS circuitry regulating current and arc stability.',
    brandFocus: 'FALCONS',
    targetRpm: 6800,
    targetTorqueNm: 550,
    efficiencyPct: 98.1,
    coreTempC: 46,
    explodedSpreadPx: 54,
    gearRotationDeg: 240,
    hotspots: [
      {
        id: 'hs-igbt',
        xPercent: 35,
        yPercent: 58,
        titleAr: 'وحدة IGBT بتردد 40kHz',
        titleEn: '40kHz IGBT Power Module',
        specValue: 'PWM DIGITAL',
        detailAr: 'استقرار فائق لقوس اللحام وعزم الدوران مع حماية فورية من تذبذب الشبكة.',
        detailEn: 'Ultra-stable arc and torque modulation with instant voltage protection.',
      },
      {
        id: 'hs-bms',
        xPercent: 74,
        yPercent: 40,
        titleAr: 'حماية خلوية ذكية BMS',
        titleEn: 'Smart 10-Cell BMS Pack',
        specValue: '21V · 4.0Ah',
        detailAr: 'موازنة تلقائية للشحن وحماية من التفريغ الزائد والحرارة.',
        detailEn: 'Active cell balancing with thermal and over-discharge protection.',
      },
    ],
  },
  {
    id: 'field-warranty',
    index: 3,
    code: 'STAGE 04',
    badgeAr: 'المرحلة 04 · الاعتمادية الميدانية والكفالة',
    badgeEn: 'STAGE 04 · FULL TORQUE OUTPUT & 12M WARRANTY',
    titleAr: 'الجاهزية القصوى للمشاريع مع كفالة ذهبية شاملة لمدة 12 شهراً',
    titleEn: 'Peak Industrial Output Backed by 12-Month Official Gold Warranty',
    subtitleAr:
      'عند اكتمال دورة السكرول، تندمج المنظومة بأقصى طاقتها التشغيلية مع اعتماد رسمي من شركة دُسُر التجارية وتغطية صيانة وقطع غيار أصلية في سرمدا وحلب وطرطوس.',
    subtitleEn:
      'At full scroll completion, the system locks into peak industrial output—certified by Dussur Trading Co. across Sarmada, Aleppo, and Tartus.',
    brandFocus: 'BOTH',
    targetRpm: 8500,
    targetTorqueNm: 780,
    efficiencyPct: 99.2,
    coreTempC: 48,
    explodedSpreadPx: 14,
    gearRotationDeg: 360,
    hotspots: [
      {
        id: 'hs-warranty',
        xPercent: 50,
        yPercent: 25,
        titleAr: 'كفالة دُسُر الذهبية 12 شهراً',
        titleEn: '12-Month Gold Warranty',
        specValue: '3 REGIONAL HUBS',
        detailAr: 'صيانة معتمدة وتوفر فوري لقطع الغيار الأصلية في الفروع الثلاثة.',
        detailEn: 'Certified servicing and genuine spare parts across all 3 branches.',
      },
      {
        id: 'hs-iso',
        xPercent: 45,
        yPercent: 74,
        titleAr: 'فحص جودة التوريد المزدوج',
        titleEn: 'Dual QC Batch Certification',
        specValue: 'FALCONS × OKHR',
        detailAr: 'كل شحنة تخضع لاختبار العزم والعزل الكهربائي قبل التوزيع للتجار.',
        detailEn: 'Every batch undergoes torque and dielectric testing prior to dispatch.',
      },
    ],
  },
];

export interface ScrollStageTelemetry {
  clampedProgress: number;
  activeStageIndex: number;
  stageLocalProgress: number;
  activeStage: EngineeringScrollStage;
  interpolatedRpm: number;
  interpolatedTorqueNm: number;
  interpolatedEfficiency: number;
  interpolatedTempC: number;
  interpolatedSpreadPx: number;
  interpolatedRotationDeg: number;
}

export function computeScrollStageFromProgress(
  rawProgress: number
): ScrollStageTelemetry {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));
  const stages = ENGINEERING_SCROLL_STAGES;
  const maxIndex = stages.length - 1;

  const scaled = clamped * maxIndex;
  const lowerIdx = Math.min(maxIndex, Math.floor(scaled));
  const upperIdx = Math.min(maxIndex, lowerIdx + 1);
  const localT = scaled - lowerIdx;

  // Choose active stage based on nearest threshold
  const activeStageIndex = Math.min(
    maxIndex,
    Math.floor(clamped * stages.length)
  );
  const activeStage = stages[activeStageIndex];

  const lower = stages[lowerIdx];
  const upper = stages[upperIdx];

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  return {
    clampedProgress: clamped,
    activeStageIndex,
    stageLocalProgress: Number(localT.toFixed(3)),
    activeStage,
    interpolatedRpm: Math.round(lerp(lower.targetRpm, upper.targetRpm, localT)),
    interpolatedTorqueNm: Math.round(
      lerp(lower.targetTorqueNm, upper.targetTorqueNm, localT)
    ),
    interpolatedEfficiency: Number(
      lerp(lower.efficiencyPct, upper.efficiencyPct, localT).toFixed(1)
    ),
    interpolatedTempC: Math.round(
      lerp(lower.coreTempC, upper.coreTempC, localT)
    ),
    interpolatedSpreadPx: Math.round(
      lerp(lower.explodedSpreadPx, upper.explodedSpreadPx, localT)
    ),
    interpolatedRotationDeg: Math.round(
      lerp(lower.gearRotationDeg, upper.gearRotationDeg, localT)
    ),
  };
}

export interface MouseTiltResult {
  rotateX: number;
  rotateY: number;
  spotlightX: number;
  spotlightY: number;
}

/**
 * Computes 3D perspective tilt angles and spotlight coordinates from normalized
 * mouse positions in the range [0, 1].
 */
export function computeMouseTiltTransform(
  normX: number,
  normY: number,
  maxDeg = 8
): MouseTiltResult {
  const cx = Math.max(0, Math.min(1, Number.isFinite(normX) ? normX : 0.5));
  const cy = Math.max(0, Math.min(1, Number.isFinite(normY) ? normY : 0.5));

  const rotateY = Number(((cx - 0.5) * 2 * maxDeg).toFixed(2));
  const rotateX = Number(((0.5 - cy) * 2 * maxDeg).toFixed(2));

  return {
    rotateX,
    rotateY,
    spotlightX: Math.round(cx * 100),
    spotlightY: Math.round(cy * 100),
  };
}

/**
 * Generates a self-contained luxury printable & interactive HTML catalog file
 * containing all Falcons Tools and OKHR Tools products and branch details.
 */
export function generateStandalonePrintableCatalogHtml(
  products: Product[],
  branches: BranchInfo[]
): string {
  const falconsCount = products.filter((p) => p.brand === 'FALCONS').length;
  const okhrCount = products.filter((p) => p.brand === 'OKHR').length;

  const branchCardsHtml = branches
    .map(
      (b) => `
      <div class="branch-card">
        <div class="branch-badge">${b.badgeAr}</div>
        <h4>${b.cityAr}</h4>
        <p>${b.addressAr}</p>
        <div class="branch-meta">${b.phone} · ${b.hoursAr}</div>
      </div>`
    )
    .join('\n');

  const productCardsHtml = products
    .map(
      (p) => `
      <article class="product-card" data-brand="${p.brand}" data-search="${(
        p.modelCode +
        ' ' +
        p.nameAr +
        ' ' +
        p.nameEn
      )
        .toLowerCase()
        .replace(/"/g, '')}">
        <div class="product-top">
          <span class="brand-tag">${p.brand} · ${p.modelCode}</span>
          <span class="price-tag">$${p.retailPrice} USD</span>
        </div>
        <div class="img-box">
          ${
            p.customImageUrl
              ? `<img src="${p.customImageUrl}" alt="${p.modelCode}" loading="lazy" />`
              : `<div class="placeholder-code">${p.modelCode}</div>`
          }
        </div>
        <div class="product-body">
          <h3>${p.nameAr}</h3>
          <p class="en-name">${p.nameEn}</p>
          <div class="specs-row">
            <span>${p.technicalSpecs?.voltage || p.quickSpecs[0] || ''}</span>
            <span>·</span>
            <span>${p.technicalSpecs?.powerOrTorque || p.quickSpecs[1] || ''}</span>
            <span>·</span>
            <span>${p.technicalSpecs?.rpm || p.quickSpecs[2] || ''}</span>
          </div>
        </div>
      </article>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>الكتالوج الهندسي الرسمي 2026 | متجر دُسُر — Falcons Tools & OKHR Tools</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: #FAF9F5;
      color: #18181B;
      line-height: 1.6;
      padding: 28px;
    }
    .container { max-width: 1240px; margin: 0 auto; }
    header {
      background: #18181B;
      color: #FAF9F5;
      border: 2px solid #00838B;
      border-radius: 24px;
      padding: 32px;
      margin-bottom: 24px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
    }
    .gold-badge {
      display: inline-block;
      background: #00838B;
      color: #FFFFFF;
      font-weight: 700;
      font-size: 12px;
      padding: 4px 12px;
      border-radius: 8px;
      margin-bottom: 8px;
    }
    h1 { font-size: 26px; margin-bottom: 6px; }
    .subtitle { color: #D6CEBF; font-size: 14px; }
    .toolbar {
      background: #FFFFFF;
      border: 1px solid #E6E1D6;
      border-radius: 16px;
      padding: 16px 20px;
      margin-bottom: 24px;
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      justify-content: space-between;
    }
    .toolbar input {
      flex: 1;
      min-width: 240px;
      padding: 10px 14px;
      border: 1px solid #D6CEBF;
      border-radius: 10px;
      font-size: 14px;
    }
    .btn {
      padding: 10px 16px;
      border-radius: 10px;
      border: 1px solid #D6CEBF;
      background: #FAF9F5;
      color: #18181B;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    .btn.active, .btn.gold {
      background: #00838B;
      color: #FFFFFF;
      border-color: #00838B;
    }
    .branches-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }
    .branch-card {
      background: #FFFFFF;
      border: 1px solid #E6E1D6;
      border-radius: 16px;
      padding: 18px;
    }
    .branch-badge {
      color: #00838B;
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 4px;
    }
    .branch-meta {
      margin-top: 8px;
      font-size: 12px;
      color: #57534E;
      font-family: monospace;
    }
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 20px;
    }
    .product-card {
      background: #FFFFFF;
      border: 1px solid #E6E1D6;
      border-radius: 18px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-inside: avoid;
    }
    .product-top {
      padding: 12px 16px;
      background: #18181B;
      color: #FAF9F5;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      font-weight: 700;
    }
    .price-tag { color: #22B2BC; font-family: monospace; font-size: 14px; }
    .img-box {
      height: 190px;
      background: #F4F2EC;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
    }
    .img-box img { max-height: 100%; max-width: 100%; object-fit: contain; }
    .product-body { padding: 16px; }
    .product-body h3 { font-size: 15px; margin-bottom: 4px; }
    .en-name { font-size: 12px; color: #78716C; margin-bottom: 10px; }
    .specs-row {
      font-size: 11px;
      color: #57534E;
      background: #FAF9F5;
      padding: 8px 10px;
      border-radius: 8px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    @media print {
      .toolbar { display: none !important; }
      body { padding: 0; background: #FFFFFF; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <span class="gold-badge">شركة دُسُر التجارية · شركة أبناء وليد عبود (تأسست 2014)</span>
        <h1>الكتالوج الهندسي الشامل لمعدات Falcons Tools و OKHR Tools</h1>
        <p class="subtitle">إجمالي المعدات المعتمدة: ${products.length} معدة (${falconsCount} Falcons · ${okhrCount} OKHR) — سرمدا · حلب · طرطوس</p>
      </div>
      <div>
        <button class="btn gold" onclick="window.print()">طباعة الكتالوج / حفظ PDF</button>
      </div>
    </header>

    <div class="toolbar">
      <input type="search" id="searchBox" placeholder="ابحث برقم الموديل أو اسم المعدة (مثال: MIG-271 أو CUT-121)..." oninput="filterCatalog()" />
      <div style="display:flex;gap:8px;">
        <button class="btn active" onclick="setBrand('ALL', this)">الكل (${products.length})</button>
        <button class="btn" onclick="setBrand('FALCONS', this)">FALCONS (${falconsCount})</button>
        <button class="btn" onclick="setBrand('OKHR', this)">OKHR (${okhrCount})</button>
      </div>
    </div>

    <section class="branches-grid">
      ${branchCardsHtml}
    </section>

    <section class="products-grid" id="catalogGrid">
      ${productCardsHtml}
    </section>
  </div>

  <script>
    let activeBrand = 'ALL';
    function setBrand(brand, btn) {
      activeBrand = brand;
      document.querySelectorAll('.toolbar .btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterCatalog();
    }
    function filterCatalog() {
      const q = (document.getElementById('searchBox').value || '').toLowerCase().trim();
      document.querySelectorAll('.product-card').forEach(card => {
        const b = card.getAttribute('data-brand');
        const s = card.getAttribute('data-search') || '';
        const matchBrand = activeBrand === 'ALL' || b === activeBrand;
        const matchQuery = !q || s.includes(q);
        card.style.display = (matchBrand && matchQuery) ? 'flex' : 'none';
      });
    }
  </script>
</body>
</html>`;
}

export type DussurExportPackageId =
  | 'project-zip'
  | 'dist-zip'
  | 'catalog-html'
  | 'catalog-csv'
  | 'database-json';

export interface DussurExportPackageDescriptor {
  id: DussurExportPackageId;
  fileName: string;
  mimeType: string;
  downloadEndpoint: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

export const DUSSUR_DRIVE_DEFAULT_FOLDER_NAME =
  'Dussur Store — ملفات متجر دُسُر والكتالوج الهندسي 2026';

export const DUSSUR_EXPORT_PACKAGES: DussurExportPackageDescriptor[] = [
  {
    id: 'project-zip',
    fileName: 'dussur-store-full-project.zip',
    mimeType: 'application/zip',
    downloadEndpoint: '/api/download/project-zip',
    titleAr: 'ملف المشروع الكامل (الكود المصدري الشامل ZIP)',
    titleEn: 'Complete Project Source Code (ZIP)',
    descriptionAr:
      'كامل ملفات الموقع (React + TypeScript + Express + لوحة التحكم + 652 معدة)',
    descriptionEn:
      'Entire React + TypeScript + Express codebase, admin portal, and 652 products',
  },
  {
    id: 'dist-zip',
    fileName: 'dussur-store-production-dist.zip',
    mimeType: 'application/zip',
    downloadEndpoint: '/api/download/dist-zip',
    titleAr: 'نسخة الاستضافة الجاهزة للرفع المباشر (dist.zip)',
    titleEn: 'Ready-to-Host Production Build (dist.zip)',
    descriptionAr:
      'النسخة المبنية النهائية الجاهزة للرفع الفوري على أي استضافة ويب',
    descriptionEn:
      'Compiled production assets ready to upload directly to any web host',
  },
  {
    id: 'catalog-html',
    fileName: 'dussur-luxury-catalog-2026.html',
    mimeType: 'text/html',
    downloadEndpoint: '/api/download/catalog-html',
    titleAr: 'الكتالوج الهندسي التفاعلي للطباعة (HTML/PDF)',
    titleEn: 'Printable Interactive Catalog (HTML)',
    descriptionAr:
      'ملف كتالوج مستقل مع البحث والطباعة لـ 652 معدة من Falcons و OKHR',
    descriptionEn:
      'Self-contained catalog file with search & print-to-PDF for all 652 tools',
  },
  {
    id: 'catalog-csv',
    fileName: 'dussur-products-catalog.csv',
    mimeType: 'text/csv',
    downloadEndpoint: '/api/download/catalog-csv',
    titleAr: 'جدول المنتجات والأسعار والمواصفات (Excel CSV)',
    titleEn: 'Products & Pricing Spreadsheet (CSV)',
    descriptionAr:
      'جدول متوافق مع برنامج Excel يضم كافة الأكواد والأسعار والمواصفات',
    descriptionEn:
      'Excel-ready UTF-8 spreadsheet of all model codes, prices, and specifications',
  },
  {
    id: 'database-json',
    fileName: 'dussur-full-database.json',
    mimeType: 'application/json',
    downloadEndpoint: '/api/download/database-json',
    titleAr: 'قاعدة البيانات الشاملة والنسخة الاحتياطية (JSON)',
    titleEn: 'Complete Database Backup (JSON)',
    descriptionAr:
      'نسخة احتياطية شاملة لكافة المنتجات والفروع والعروض وروابط الصور',
    descriptionEn:
      'Complete structured JSON backup of all products, branches, offers, and Drive links',
  },
];

export interface DriveFileUploadMetadata {
  name: string;
  mimeType: string;
  parents?: string[];
  description?: string;
}

export function buildDriveMultipartMetadataPart(
  fileName: string,
  mimeType: string,
  parentFolderId?: string,
  description?: string
): DriveFileUploadMetadata {
  const metadata: DriveFileUploadMetadata = {
    name: fileName.trim(),
    mimeType: mimeType.trim(),
  };
  if (parentFolderId && parentFolderId.trim()) {
    metadata.parents = [parentFolderId.trim()];
  }
  if (description && description.trim()) {
    metadata.description = description.trim();
  }
  return metadata;
}

export function buildDriveFolderViewUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${encodeURIComponent(
    folderId.trim()
  )}`;
}

export function buildDriveFileViewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${encodeURIComponent(
    fileId.trim()
  )}/view`;
}




