import { CategoryId, Product } from '../types/catalog';

/* -------------------------------------------------------------------------
   Catalog normaliser
   - Names: keep only the product name (no brand words, notes or colours).
   - Specs: read real values (voltage, power, speed, size, ...) from the name.
   - Categories: assign by product type so each shelf holds the right tools.
   ------------------------------------------------------------------------- */

type SpecRow = { labelAr: string; labelEn: string; value: string };

const BRAND_WORDS_AR = /\s*(فالكونز|أوخر|فالكونز تولز|أوخر تولز)\s*/g;
const BRAND_WORDS_EN = /\b(Falcons Tools|OKHR Tools|Falcons|OKHR)\b\s*/gi;

export const cleanNameAr = (raw: string): string => {
  let s = raw;
  s = s.replace(/\s*\([^)]*\)/g, ''); // (notes)
  s = s.replace(/\s+مع\s.*$/, ''); // "with ..." clauses
  s = s.replace(/\s*[—–]\s*.*$/, ''); // dash suffixes
  s = s.replace(/\s+ب(?:صندوق|حقيبة)\s+\S+(?:\s+\S+)?$/, ''); // case colour
  s = s.replace(/\s+(?:صندوق|حقيبة)\s+(?:أحمر|أزرق|أخضر|ذهبي|فضي|أسود|حمراء|خضراء|زرقاء|سوداء)$/, '');
  s = s.replace(BRAND_WORDS_AR, ' ');
  return s.replace(/\s{2,}/g, ' ').trim();
};

export const cleanNameEn = (raw: string): string => {
  let s = raw;
  s = s.replace(/\s*\([^)]*\)/g, '');
  s = s.replace(/\s+with\s.*$/i, '');
  s = s.replace(/\s+-\s+.*$/, '');
  s = s.replace(/^(Falcons Tools|OKHR Tools|Falcons|OKHR)\s+/i, '');
  s = s.replace(BRAND_WORDS_EN, '');
  return s.replace(/\s{2,}/g, ' ').trim();
};

/* ---------------- Categories ---------------- */

export const categorize = (p: Product): CategoryId => {
  const t = `${cleanNameEn(p.nameEn)} ${cleanNameAr(p.nameAr)}`.toLowerCase();
  const has = (re: RegExp) => re.test(t);

  if (has(/weld|\bmig\b|\btig\b|\bmma\b|plasma|inverter|لحام|بلازما|إنفرتر|انفرتر|ppr|بواري/))
    return 'welding-inverters';
  if (has(/grinder|جلخ|صاروخ|sander|حفاف|polish|ملمع/)) return 'angle-grinders';
  if (has(/drill|hammer|chaser|grooving|مثقب|مطرقة|مطارق|همر|\bsds\b|دريل|تكسير|تيب|شق جدران/))
    return 'drills-hammers';
  if (has(/cable|booster|jumper|jump|kit ?starter|كبل|اشتراك|إقلاع|hose|خرطوم|nozzle|فوهة|foam|رغوة|charger|شاحن|\bscrew\b|\bbolt\b|\bnut\b|براغي|مسامير|فيش|anchor|mask|قناع|safety|حماية|\bgas\b|غاز|power bank|بنك طاقة|\bbits?\b|رؤوس/))
    return 'accessories';
  if (has(/socket|حبات|فنجان|تحويلة|adapter|reducer/)) return 'hand-wrenches';
  if (has(/impact|شد عذق|فرد شد|صدمي|صدمية|air gun|مدفع/)) return 'impact-wrenches';
  if (has(/spray|مسدس غسيل|compress|pump|washer|blower|drain|dredg|auger|تسليك|ضاغط|كمبريسر|كومبرسور|كور|مضخة|مضخات|مغسلة|مغاسل|منفاخ|منافيخ|نفاخ|هواء|\bair\b/))
    return 'compressors-pumps';
  if (has(/saw|منشار|مناشير|pruner|تقليم|vibrator|رجاج|combo|اكياس|أكياس|sewing|خياطة|cordless|بطارية|electric|كهربائي|router|فريزة|mixer|خلاط|generator|مولد|planer|قشارة/))
    return 'cordless-power';
  if (has(/plier|pliers|كماشة|كماشات|pipe|مواسير|أنابيب|cutter|قاطع|shears|مقص|level|ميزان|tape|زرادية|ملزمة|vise|hacksaw|crimp|كابسة|كاشطة|circlip|سيركليب/))
    return 'hand-pliers';
  if (has(/tester|فاحص|probe|مسبار|grease|شحم|lubric|filter|فلتر|piston|مكبس|حلقات|puller|مسحب|\blever\b|\bpry\b|\bjack\b|رافعة|\btire\b|\btyre\b|إطار|valve|صمام|gauge|bearing|\boil\b|زيت|inflator|نفخ/))
    return 'hand-service';
  if (has(/wrench|spanner|socket|ratchet|\bkey\b|مفتاح|مفاتيح|رينغ|شق|سوكيت|سوكت|كرنك|بنطة|allen|\bhex\b|\bdriver\b|مفك|طقطاق/))
    return 'hand-wrenches';
  return 'hand-tools-kits';
};

/* ---------------- Specs ---------------- */

const first = (s: string, re: RegExp): string | undefined => {
  const m = s.match(re);
  return m ? m[1] : undefined;
};

export const deriveSpecs = (p: Product): { specs: SpecRow[]; tech: NonNullable<Product['technicalSpecs']>; quick: string[] } => {
  const en = p.nameEn;
  const ar = p.nameAr;
  const both = `${en} | ${ar}`;

  const volt = first(both, /\b(\d{1,3}(?:\.\d)?)\s?V\b/i) ?? first(ar, /(\d{1,3}(?:\.\d)?)\s?فولت/);
  const ah = first(both, /\b(\d(?:\.\d)?)\s?Ah\b/i);
  const watt = first(both, /\b(\d{2,5})\s?W\b/i) ?? first(ar, /(\d{2,5})\s?واط/);
  const kw = first(both, /\b(\d(?:\.\d)?)\s?kW\b/i);
  const rpm = first(both, /\b(\d{3,5})\s?RPM\b/i) ?? first(ar, /(\d{3,5})\s?دورة/);
  const nm = first(both, /\b(\d{2,4})\s?Nm\b/i);
  const amp = first(both, /\b(\d{2,4})\s?A\b/) ?? first(ar, /(\d{2,4})\s?أمبير/);
  const mm = first(both, /\b(\d{2,3})\s?mm\b/i) ?? first(ar, /(\d{2,3})\s?مم/);
  const inch = first(both, /\b(\d{1,2}(?:\.\d+)?)\s?(?:-?inch|")/i) ?? first(ar, /(\d{1,2}(?:\.\d+)?)\s?إنش/);
  const cc = first(both, /\b(\d{3,4})\s?cc\b/i);
  const liter = first(both, /\b(\d{1,3}(?:\.\d)?)\s?L\b/) ?? first(ar, /(\d{1,3}(?:\.\d)?)\s?لتر/);
  const ton = first(both, /\b(\d{1,2}(?:\.\d)?)\s?ton\b/i) ?? first(ar, /(\d{1,2}(?:\.\d)?)\s?طن/);
  const kg = first(both, /\b(\d{1,3}(?:\.\d+)?)\s?kg\b/i) ?? first(ar, /(\d{1,3}(?:\.\d+)?)\s?كغ/);
  const brushless = /brushless|برشلس/i.test(both) ? 'Brushless' : undefined;

  const voltText = [volt ? `${volt}V` : undefined, ah ? `${ah}Ah` : undefined].filter(Boolean).join(' · ') || undefined;
  const powerText = kw ? `${kw}kW` : watt ? `${watt}W` : nm ? `${nm} Nm` : undefined;
  const sizeText = mm ? `${mm} mm` : inch ? `${inch}"` : undefined;
  const capText = cc ? `${cc} cc` : ton ? `${ton} ton` : liter ? `${liter} L` : undefined;
  const ampText = amp ? `${amp}A` : undefined;
  const weightText = kg ? `${kg} kg` : undefined;
  const speedText = rpm ? `${rpm} RPM` : undefined;

  const brand = p.brand === 'OKHR' ? 'OKHR Tools' : 'Falcons Tools';

  const specs: SpecRow[] = [
    { labelAr: 'العلامة التجارية', labelEn: 'Brand', value: brand },
    { labelAr: 'رقم الموديل', labelEn: 'Model', value: p.modelCode },
  ];
  if (voltText) specs.push({ labelAr: 'الجهد والبطارية', labelEn: 'Voltage & Battery', value: voltText });
  if (powerText) specs.push({ labelAr: 'القدرة / العزم', labelEn: 'Power / Torque', value: powerText });
  if (speedText) specs.push({ labelAr: 'السرعة', labelEn: 'Speed', value: speedText });
  if (sizeText) specs.push({ labelAr: 'المقاس', labelEn: 'Size', value: sizeText });
  if (capText) specs.push({ labelAr: 'السعة', labelEn: 'Capacity', value: capText });
  if (ampText) specs.push({ labelAr: 'شدة التيار', labelEn: 'Current', value: ampText });
  if (weightText) specs.push({ labelAr: 'الوزن', labelEn: 'Weight', value: weightText });
  if (brushless) specs.push({ labelAr: 'نوع المحرك', labelEn: 'Motor', value: 'Brushless' });
  specs.push({
    labelAr: 'الكفالة',
    labelEn: 'Warranty',
    value: p.warrantyMonths ? `${p.warrantyMonths} شهراً` : '—',
  });

  const tech = {
    voltage: voltText ?? '—',
    powerOrTorque: powerText ?? '—',
    rpm: speedText ?? '—',
    weight: weightText ?? '—',
    warrantyAr: p.warrantyMonths ? `${p.warrantyMonths} شهراً` : 'كفالة',
    warrantyEn: p.warrantyMonths ? `${p.warrantyMonths}-month warranty` : 'Warranty',
    originAr: brand,
    originEn: brand,
  };

  const quick = [voltText, powerText, speedText, sizeText, capText, ampText, brushless].filter(
    (x): x is string => Boolean(x)
  ).slice(0, 4);

  return { specs, tech, quick };
};

/* ---------------- Product ---------------- */

export const normalizeProduct = (p: Product): Product => {
  const { specs, tech, quick } = deriveSpecs(p);
  const nameAr = cleanNameAr(p.nameAr) || p.nameAr;
  const nameEn = cleanNameEn(p.nameEn) || p.nameEn;
  return {
    ...p,
    nameAr,
    nameEn,
    categoryId: categorize(p),
    quickSpecs: quick.length ? quick : p.quickSpecs,
    technicalSpecs: tech,
    specs,
    boxContentsAr: p.boxContentsAr,
    boxContentsEn: p.boxContentsEn,
  };
};
