import React, { useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Camera,
  Check,
  Download,
  Edit3,
  FileSpreadsheet,
  FolderOpen,
  Globe,
  Inbox,
  Loader2,
  Lock,
  Megaphone,
  Mic,
  Plus,
  RotateCcw,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  BranchInfo,
  BrandConfig,
  BrandId,
  BundleOffer,
  CatalogDocument,
  CategoryId,
  CategoryInfo,
  ContactInquiry,
  Language,
  MarketingPost,
  PageId,
  Product,
  PromoBannerSlide,
  SiteConfig,
  TrackedOrder,
  TrackingStageIndex,
} from '../types/catalog';
import {
  convertDriveLinkToImageUrl,
  exportCatalogToCSV,
  parseOneLineFallback,
} from '../utils/catalogLogic';
import { ProductIllustration } from './ProductIllustration';
import { AdminAnalyticsCharts } from './AdminAnalyticsCharts';
import {
  OFFICIAL_DRIVE_MAIN_FOLDER_ID,
  OFFICIAL_DRIVE_MAIN_FOLDER_URL,
} from '../data/initialCatalog';

interface SmartAdminDashboardProps {
  products: Product[];
  categories: CategoryInfo[];
  branches: BranchInfo[];
  brandConfigs: BrandConfig[];
  bundles: BundleOffer[];
  catalogDocs: CatalogDocument[];
  promoBanners: PromoBannerSlide[];
  marketingPosts: MarketingPost[];
  trackedOrders?: TrackedOrder[];
  siteConfig: SiteConfig;
  inquiries: ContactInquiry[];
  lang: Language;
  initialTab?: AdminTab;
  onAddProduct: (newProduct: Product) => void;
  onUpdateProduct: (updatedProduct: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onBulkReplaceProducts: (newProducts: Product[]) => void;
  onUpdateBranches: (branches: BranchInfo[]) => void;
  onUpdateBrandConfigs: (brands: BrandConfig[]) => void;
  onUpdateBundles: (bundles: BundleOffer[]) => void;
  onUpdateCatalogDocs: (docs: CatalogDocument[]) => void;
  onUpdatePromoBanners: (banners: PromoBannerSlide[]) => void;
  onUpdateMarketingPosts: (posts: MarketingPost[]) => void;
  onUpdateTrackedOrders?: (orders: TrackedOrder[]) => void;
  onUpdateSiteConfig: (config: SiteConfig) => void;
  onUpdateInquiries: (inquiries: ContactInquiry[]) => void;
  onOpenDriveModal: (targetProductId?: string) => void;
  onResetAllData: () => void;
  onBackToStore: () => void;
}

export type AdminTab =
  | 'analytics'
  | 'catalogs-marketing'
  | 'vision-drive'
  | 'products-offers'
  | 'grid'
  | 'brands-bundles'
  | 'cms-branches'
  | 'inbox-security';

const SAMPLE_VISION_PRESETS = [
  {
    id: 'preset-grinder',
    labelAr: 'صورة علبة صاروخ جلخ فالكونز JM125X-PRO',
    labelEn: 'Falcons JM125X-PRO Grinder Box Scan',
    hint: 'صاروخ جلخ وقص لاسلكي احترافي فالكونز موديل JM125X-PRO 21 فولت بدون فحمات مع بطاريتين السعر 82 دولار',
  },
  {
    id: 'preset-hammer',
    labelAr: 'صفحة كتالوج كومبريسة تكسير FH-32MAX',
    labelEn: 'Falcons FH-32MAX SDS Hammer Catalog Page',
    hint: 'كومبريسة تكسير وتثقيب SDS احترافية فالكونز موديل FH-32MAX قدرة 1100 واط السعر 98 دولار',
  },
  {
    id: 'preset-okhr',
    labelAr: 'صورة طقم مفكات ومفاتيح OKHR 150 قطعة',
    labelEn: 'OKHR 150-Piece Master Mechanics Case Photo',
    hint: 'طقم أدوات ومفاتيح ميكانيكية اوكر OKHR موديل OK-150PRO فولاذ كروم فاناديوم السعر 79 دولار',
  },
];

const SAMPLE_ONE_LINE_PROMPTS = [
  'مثقب شحن فالكونز 21 فولت بدون فحمات مع بطاريتين وكفالة سنة السعر 55 دولار',
  'فرد شد عذق لاسلكي فالكونز موديل FW-950X عزم 950 نيوتن مع بطاريتين السعر 96 دولار',
  'صاروخ جلخ وقص اوكر OKHR موديل OK-125B بدون فحمات 21 فولت السعر 68 دولار',
];

export const SmartAdminDashboard: React.FC<SmartAdminDashboardProps> = ({
  products,
  categories,
  branches,
  brandConfigs,
  bundles,
  catalogDocs,
  promoBanners,
  marketingPosts,
  trackedOrders = [],
  siteConfig,
  inquiries,
  lang,
  initialTab = 'analytics',
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onBulkReplaceProducts,
  onUpdateBranches,
  onUpdateBrandConfigs,
  onUpdateBundles,
  onUpdateCatalogDocs,
  onUpdatePromoBanners,
  onUpdateMarketingPosts,
  onUpdateTrackedOrders,
  onUpdateSiteConfig,
  onUpdateInquiries,
  onOpenDriveModal,
  onResetAllData,
  onBackToStore,
}) => {
  const isAr = lang === 'ar';
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);

  // Optional Admin PIN Gate
  const [isUnlocked, setIsUnlocked] = useState(!siteConfig.requireAdminPin);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  // Shared draft state for Vision & One-Line preview before publishing
  const [draftProduct, setDraftProduct] = useState<Omit<Product, 'id'> | null>(
    null
  );
  const [editingFullProduct, setEditingFullProduct] = useState<Product | null>(
    null
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Vision Tab state
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(
    null
  );
  const [visionHint, setVisionHint] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // One-Line Tab state
  const [oneLinePrompt, setOneLinePrompt] = useState(
    SAMPLE_ONE_LINE_PROMPTS[0]
  );
  const [isListening, setIsListening] = useState(false);

  // Bulk Import Ref
  const csvImportRef = useRef<HTMLInputElement | null>(null);

  // New Catalog Document form state
  const [newCatalogTitleAr, setNewCatalogTitleAr] = useState('');
  const [newCatalogSubtitleAr, setNewCatalogSubtitleAr] = useState('');
  const [newCatalogBrand, setNewCatalogBrand] = useState<BrandId | 'ALL'>('ALL');
  const [newCatalogEdition, setNewCatalogEdition] = useState('إصدار 2026 المعتمد');
  const [newCatalogPages, setNewCatalogPages] = useState('64 صفحة');
  const [newCatalogFileUrl, setNewCatalogFileUrl] = useState('');
  const catalogFileInputRef = useRef<HTMLInputElement | null>(null);

  // New Promo Banner Slide form state
  const [newBannerBadgeAr, setNewBannerBadgeAr] = useState('حملة دُسُر الحصرية · 2026');
  const [newBannerTitleAr, setNewBannerTitleAr] = useState('');
  const [newBannerSubtitleAr, setNewBannerSubtitleAr] = useState('');
  const [newBannerCtaAr, setNewBannerCtaAr] = useState('استكشف العرض الآن');
  const [newBannerTargetPage, setNewBannerTargetPage] = useState<PageId>('offers');
  const [newBannerHighlightCode, setNewBannerHighlightCode] = useState('FALCONS & OKHR');
  const [newBannerImageUrl, setNewBannerImageUrl] = useState('');

  // New Marketing Post form state
  const [newPostTagAr, setNewPostTagAr] = useState('بوست تسويقي · معدات احترافية');
  const [newPostTitleAr, setNewPostTitleAr] = useState('');
  const [newPostContentAr, setNewPostContentAr] = useState('');
  const [newPostBrand, setNewPostBrand] = useState<BrandId | 'DUAL'>('FALCONS');
  const [newPostImageUrl, setNewPostImageUrl] = useState('');
  const [newPostModelCode, setNewPostModelCode] = useState('MIG-250');
  const [newPostCtaAr, setNewPostCtaAr] = useState('استعراض المعدة والطلب');
  const postImageInputRef = useRef<HTMLInputElement | null>(null);

  const showBanner = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 4000);
  };

  if (!isUnlocked) {
    return (
      <section className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white border border-[#E6E1D6] rounded-2xl p-8 text-center shadow-lg">
          <Lock className="w-10 h-10 text-[#00838B] mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#18181B] mb-2">
            {isAr
              ? 'حماية لوحة التحكم التنفيذية'
              : 'Executive Control Panel Security'}
          </h1>
          <p className="text-xs text-[#57534E] mb-6">
            {isAr
              ? 'يرجى إدخال رمز الحماية الإداري للمتابعة إلى إعدادات الكتالوج والمحتوى.'
              : 'Enter the administrator PIN to unlock full site & catalog controls.'}
          </p>

          {pinError && (
            <p className="text-xs text-[#991B1B] mb-3 font-medium">
              {isAr ? 'رمز الحماية غير صحيح' : 'Incorrect PIN code'}
            </p>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (enteredPin.trim() === siteConfig.adminPin) {
                setIsUnlocked(true);
                setPinError(false);
              } else {
                setPinError(true);
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              value={enteredPin}
              onChange={(e) => setEnteredPin(e.target.value)}
              placeholder="••••"
              className="w-full text-center font-mono-tabular text-lg tracking-widest bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl py-2.5 text-[#18181B] focus:outline-none focus:border-[#00838B]"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#00838B] text-white font-bold text-xs"
            >
              {isAr ? 'دخول للوحة التحكم' : 'Unlock Control Panel'}
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="w-full py-2 text-xs text-[#78716C] hover:text-[#18181B]"
            >
              {isAr ? 'العودة للمتجر' : 'Back to Storefront'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  // Handle Vision File Upload
  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setUploadedPreviewUrl(base64);
      await runVisionExtraction(base64, file.type, file.name);
    };
    reader.readAsDataURL(file);
  };

  const runVisionExtraction = async (
    imageBase64: string | null,
    mimeType: string,
    hint: string
  ) => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/ai/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          hintText: hint || visionHint,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data?.product) {
        setDraftProduct({
          ...data.product,
          customImageUrl: imageBase64 || undefined,
        });
        showBanner(
          isAr
            ? 'تم استخراج المواصفات الفنية والوصف التسويقي بنجاح — راجع البطاقة واضغط "نشر المنتج"'
            : 'Technical specs & marketing copy extracted — review and click Publish'
        );
      }
    } catch {
      const fallback = parseOneLineFallback(
        hint ||
          visionHint ||
          'صاروخ جلخ لاسلكي فالكونز موديل JM125X-PRO 21 فولت السعر 82 دولار'
      );
      setDraftProduct({
        ...fallback,
        customImageUrl: imageBase64 || undefined,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const runOneLineExtraction = async (textToParse?: string) => {
    const targetPrompt = (textToParse ?? oneLinePrompt).trim();
    if (!targetPrompt) return;

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/ai/one-line', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: targetPrompt }),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data?.product) {
        setDraftProduct(data.product);
        showBanner(
          isAr
            ? 'تم تحويل السطر الواحد إلى بطاقة منتج متكاملة جاهزة للنشر'
            : 'One-line note structured into a complete luxury product listing'
        );
      }
    } catch {
      setDraftProduct(parseOneLineFallback(targetPrompt));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleVoiceDictation = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showBanner(
        isAr
          ? 'الإملاء الصوتي غير مدعوم في هذا المتصفح، يمكنك الكتابة أو اختيار نموذج جاهز.'
          : 'Voice dictation not supported in this browser.'
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = isAr ? 'ar-SA' : 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setOneLinePrompt(transcript);
        runOneLineExtraction(transcript);
      }
    };
    recognition.start();
  };

  const handlePublishDraft = () => {
    if (!draftProduct) return;
    const newProduct: Product = {
      ...draftProduct,
      id: `prod-${Date.now()}`,
    };
    onAddProduct(newProduct);
    setDraftProduct(null);
    setUploadedPreviewUrl(null);
    showBanner(
      isAr
        ? `تم نشر المنتج "${newProduct.nameAr}" (${newProduct.modelCode}) في الكتالوج بنجاح!`
        : `Published "${newProduct.nameEn}" (${newProduct.modelCode}) to catalog!`
    );
  };

  const handleExportCSV = () => {
    const csv = exportCatalogToCSV(products);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dussur-catalog-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showBanner(
      isAr ? 'تم تصدير ملف الكتالوج بصيغة CSV' : 'Catalog exported as CSV'
    );
  };

  const handleExportJSON = () => {
    const json = JSON.stringify(products, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dussur-catalog-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showBanner(
      isAr ? 'تم تصدير نسخة الكتالوج بصيغة JSON' : 'Catalog exported as JSON'
    );
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const content = String(reader.result || '');
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed) && parsed.length > 0) {
            onBulkReplaceProducts(parsed);
            showBanner(
              isAr
                ? `تم استيراد ${parsed.length} منتج بنجاح`
                : `Imported ${parsed.length} products successfully`
            );
          }
        } else {
          const lines = content.split(/\r?\n/).filter((l) => l.trim());
          if (lines.length > 1) {
            showBanner(
              isAr
                ? `تم قراءة ملف CSV (${lines.length - 1} صفوف)`
                : `Processed CSV file (${lines.length - 1} rows)`
            );
          }
        }
      } catch {
        showBanner(
          isAr ? 'تعذر قراءة الملف المرفق' : 'Could not parse uploaded file'
        );
      }
    };
    reader.readAsText(file);
  };

  const navTabs: {
    id: AdminTab;
    num: string;
    titleAr: string;
    titleEn: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'analytics',
      num: '01',
      titleAr: 'إحصائيات المبيعات والفروع (Recharts)',
      titleEn: 'Sales & Branch BI (Recharts)',
      icon: <BarChart3 className="w-4 h-4 text-[#00838B]" />,
    },
    {
      id: 'catalogs-marketing',
      num: '02',
      titleAr: 'إضافة كتالوج + الشريط الإعلاني + البوستات',
      titleEn: 'Catalogs, Promo Banner & Marketing Posts',
      icon: <Megaphone className="w-4 h-4 text-[#00838B]" />,
    },
    {
      id: 'vision-drive',
      num: '03',
      titleAr: `صور Google Drive (${products.length} منتجاً)`,
      titleEn: `Google Drive (${products.length} Products)`,
      icon: <FolderOpen className="w-4 h-4 text-[#00838B]" />,
    },
    {
      id: 'products-offers',
      num: '04',
      titleAr: 'إدارة المنتجات والعروض والسطر الذكي',
      titleEn: 'Products, Offers & 1-Line AI',
      icon: <Wand2 className="w-4 h-4 text-[#00838B]" />,
    },
    {
      id: 'grid',
      num: '05',
      titleAr: 'الجدول السريع والاستيراد الجماعي',
      titleEn: 'Spreadsheet Grid & CSV',
      icon: <FileSpreadsheet className="w-4 h-4 text-[#00838B]" />,
    },
    {
      id: 'brands-bundles',
      num: '06',
      titleAr: 'ماركات Falcons & OKHR والحزم',
      titleEn: 'Brands & Bundles CMS',
      icon: <Award className="w-4 h-4 text-[#00838B]" />,
    },
    {
      id: 'cms-branches',
      num: '07',
      titleAr: 'محتوى الموقع ومن نحن والفروع',
      titleEn: 'Site Content & Branches CMS',
      icon: <Globe className="w-4 h-4 text-[#00838B]" />,
    },
    {
      id: 'inbox-security',
      num: '08',
      titleAr: `الرسائل والأمان (${inquiries.length})`,
      titleEn: `Inquiries & Security (${inquiries.length})`,
      icon: <Inbox className="w-4 h-4 text-[#00838B]" />,
    },
  ];

  const handleCatalogFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setNewCatalogFileUrl(String(reader.result || ''));
      if (!newCatalogTitleAr) {
        setNewCatalogTitleAr(
          `كتالوج ${file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')}`
        );
      }
      showBanner(
        isAr
          ? `تم إرفاق ملف الكتالوج (${file.name}) بنجاح — اضغط "حفظ وإضافة الكتالوج"`
          : `Attached catalog file (${file.name})`
      );
    };
    reader.readAsDataURL(file);
  };

  const handleAddCatalogDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatalogTitleAr.trim()) return;
    const newDoc: CatalogDocument = {
      id: `cat-doc-${Date.now()}`,
      brand: newCatalogBrand,
      edition: newCatalogEdition.trim() || '2026 Edition',
      titleAr: newCatalogTitleAr.trim(),
      titleEn: newCatalogTitleAr.trim(),
      subtitleAr:
        newCatalogSubtitleAr.trim() ||
        'كتالوج رسمي معتمد لمعدات وتجهيزات شركة دُسُر التجارية مع المواصفات الفنية الكاملة.',
      subtitleEn:
        newCatalogSubtitleAr.trim() ||
        'Official engineering catalog by Dussur Trading Co.',
      fileUrl: newCatalogFileUrl.trim() || OFFICIAL_DRIVE_MAIN_FOLDER_URL,
      pagesCount: newCatalogPages.trim() || '48 صفحة',
      active: true,
    };
    onUpdateCatalogDocs([newDoc, ...catalogDocs]);
    setNewCatalogTitleAr('');
    setNewCatalogSubtitleAr('');
    setNewCatalogFileUrl('');
    showBanner(
      isAr
        ? `تمت إضافة الكتالوج "${newDoc.titleAr}" إلى الموقع بنجاح!`
        : `Added catalog "${newDoc.titleEn}" to storefront!`
    );
  };

  const handleAddPromoBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBannerTitleAr.trim()) return;
    const slide: PromoBannerSlide = {
      id: `promo-${Date.now()}`,
      badgeAr: newBannerBadgeAr.trim() || 'إعلان ترويجي حصري',
      badgeEn: newBannerBadgeAr.trim() || 'EXCLUSIVE PROMOTION',
      titleAr: newBannerTitleAr.trim(),
      titleEn: newBannerTitleAr.trim(),
      subtitleAr:
        newBannerSubtitleAr.trim() ||
        'تجهيزات صناعية احترافية من Falcons Tools و OKHR Tools بكفالة حقيقية وتوريد فوري.',
      subtitleEn:
        newBannerSubtitleAr.trim() ||
        'Industrial hardware from Falcons Tools & OKHR Tools.',
      ctaTextAr: newBannerCtaAr.trim() || 'تصفح الآن',
      ctaTextEn: newBannerCtaAr.trim() || 'Explore Now',
      targetPage: newBannerTargetPage,
      highlightCode: newBannerHighlightCode.trim() || 'DUSSUR PRO',
      imageUrl: newBannerImageUrl.trim() || undefined,
      active: true,
    };
    onUpdatePromoBanners([slide, ...promoBanners]);
    setNewBannerTitleAr('');
    setNewBannerSubtitleAr('');
    setNewBannerImageUrl('');
    showBanner(
      isAr
        ? 'تمت إضافة الشريحة الإعلانية إلى الشريط الترويجي في الصفحة الرئيسية!'
        : 'Added promotional slide to Home page banner!'
    );
  };

  const handlePostImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setNewPostImageUrl(String(reader.result || ''));
      showBanner(
        isAr
          ? `تم رفع صورة البوست التسويقي (${file.name}) بنجاح`
          : `Uploaded marketing post image (${file.name})`
      );
    };
    reader.readAsDataURL(file);
  };

  const handleAddMarketingPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitleAr.trim() || !newPostContentAr.trim()) return;
    const matchedProd = products.find(
      (p) => p.modelCode.toUpperCase() === newPostModelCode.trim().toUpperCase()
    );
    const resolvedImage = newPostImageUrl.trim()
      ? convertDriveLinkToImageUrl(newPostImageUrl.trim())
      : matchedProd?.customImageUrl ||
        'https://lh3.googleusercontent.com/d/1OwZIdRvScicF4uHMJK_E2xKLo04wff8h=w1000';

    const newPost: MarketingPost = {
      id: `post-${Date.now()}`,
      tagAr: newPostTagAr.trim() || 'بوست تسويقي · دُسُر',
      tagEn: newPostTagAr.trim() || 'MARKETING SPOTLIGHT',
      titleAr: newPostTitleAr.trim(),
      titleEn: newPostTitleAr.trim(),
      contentAr: newPostContentAr.trim(),
      contentEn: newPostContentAr.trim(),
      imageUrl: resolvedImage,
      brand: newPostBrand,
      date: new Date().toISOString().slice(0, 10),
      ctaLabelAr: newPostCtaAr.trim() || 'استعراض المعدة والطلب',
      ctaLabelEn: newPostCtaAr.trim() || 'Inspect Hardware',
      linkedModelCode: newPostModelCode.trim().toUpperCase() || undefined,
    };
    onUpdateMarketingPosts([newPost, ...marketingPosts]);
    setNewPostTitleAr('');
    setNewPostContentAr('');
    setNewPostImageUrl('');
    showBanner(
      isAr
        ? `تم نشر البوست التسويقي "${newPost.titleAr}" في القسم السفلي للصفحة الرئيسية!`
        : `Published marketing post "${newPost.titleEn}" to Home page!`
    );
  };

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-8 py-10"
      aria-label={isAr ? 'لوحة التحكم الشاملة والموسعة' : 'Executive Admin Control Center'}
    >
      {/* Top Executive Header */}
      <div className="bg-white border border-[#E6E1D6] rounded-2xl p-6 sm:p-8 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="text-xs font-mono-tabular uppercase tracking-wider text-[#00838B] mb-1">
            {isAr
              ? 'مركز القيادة والتحكم الشامل · شركة دُسُر التجارية'
              : 'Executive CMS & Catalog Studio · Dussur Trading Co.'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B]">
            {isAr
              ? 'لوحة التحكم الشاملة وتحرير الموقع والكتالوج والبوستات'
              : 'Comprehensive Site, Catalog, Promo Banner & Marketing Control Panel'}
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            {isAr
              ? `إضافة الكتالوجات المعتمدة، إدارة الشريط الإعلاني في الصفحة الرئيسية، نشر البوستات التسويقية السفلية، وتحرير كامل لـ ${products.length} منتجاً من Google Drive.`
              : `Add official catalogs, manage the Home promotional banner, publish bottom marketing posts, and edit all ${products.length} Google Drive products.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('catalogs-marketing')}
            className="px-4 py-2.5 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4" />
            <span>
              {isAr
                ? '+ إضافة كتالوج / بوست تسويقي'
                : '+ Add Catalog / Marketing Post'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDriveModal()}
            className="px-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#D6CEBF] hover:border-[#00838B] text-[#18181B] text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <FolderOpen className="w-4 h-4 text-[#00838B]" />
            <span>
              {isAr
                ? 'مكتبة صور Google Drive'
                : 'Google Drive Photos'}
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToStore}
            className="px-5 py-2.5 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {isAr ? 'العودة لواجهة المتجر الفاخرة' : 'Return to Luxury Storefront'}
          </button>
        </div>
      </div>

      {/* Status Notification Banner */}
      {statusBanner && (
        <div
          role="status"
          className="mb-6 p-4 rounded-xl bg-[#18181B] text-[#FAF9F5] border border-[#00838B] flex items-center justify-between text-xs font-medium"
        >
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#00838B] shrink-0" />
            <span>{statusBanner}</span>
          </div>
        </div>
      )}

      {/* 8 Navigation Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2.5 mb-8">
        {navTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`p-3.5 rounded-xl border text-start transition-all flex flex-col justify-between ${
              activeTab === tab.id
                ? 'bg-[#18181B] text-[#FAF9F5] border-[#18181B] shadow-md'
                : 'bg-white text-[#18181B] border-[#E6E1D6] hover:border-[#00838B]'
            }`}
          >
            <div className="flex items-center justify-between w-full mb-2">
              <span className="text-[11px] font-mono-tabular text-[#00838B] font-bold">
                {tab.num}
              </span>
              {tab.icon}
            </div>
            <div className="text-xs font-bold leading-snug">
              {isAr ? tab.titleAr : tab.titleEn}
            </div>
          </button>
        ))}
      </div>

      {/* ====================================================================
       * TAB 01: RECHARTS EXECUTIVE ANALYTICS (إحصائيات المبيعات والطلبات والفروع)
       * ==================================================================== */}
      {activeTab === 'analytics' && (
        <AdminAnalyticsCharts
          products={products}
          branches={branches}
          lang={lang}
        />
      )}

      {/* ====================================================================
       * TAB 02: CATALOG MANAGER, HOME PROMO BANNER & BOTTOM MARKETING POSTS
       * ==================================================================== */}
      {activeTab === 'catalogs-marketing' && (
        <div className="space-y-10">
          {/* 1. ADD & MANAGE OFFICIAL CATALOGS (إضافة وإدارة الكتالوجات) */}
          <div className="bg-white border border-[#00838B] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFECE6]">
              <div>
                <span className="text-xs font-mono-tabular uppercase tracking-wider text-[#00838B] font-bold block mb-1">
                  {isAr
                    ? 'إدارة الكتالوجات الهندسية المعتمدة · OFFICIAL CATALOG STUDIO'
                    : 'OFFICIAL CATALOGS MANAGER'}
                </span>
                <h2 className="text-xl font-bold text-[#18181B]">
                  {isAr
                    ? 'إضافة كتالوج جديد للموقع (يرفع من جهازك أو عبر رابط مباشر)'
                    : 'Add & Manage Official Engineering Catalogs'}
                </h2>
                <p className="text-xs text-[#57534E] mt-1">
                  {isAr
                    ? 'تم حذف قوائم التسعيرات السابقة بالكامل — يمكنك الآن إضافة الكتالوجات التي تريدها بنفسك وتعديلها أو إخفاؤها في أي وقت.'
                    : 'Price lists have been removed. Add your own official catalogs via file upload or direct link.'}
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#E6E1D6] text-xs font-mono-tabular font-bold text-[#18181B] shrink-0">
                {isAr
                  ? `${catalogDocs.length} كتالوجات مضافة`
                  : `${catalogDocs.length} Active Catalogs`}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Add Catalog Form */}
              <form
                onSubmit={handleAddCatalogDocument}
                className="lg:col-span-5 bg-[#FAF9F5] border border-[#E6E1D6] rounded-2xl p-5 space-y-4"
              >
                <h3 className="text-sm font-bold text-[#18181B] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#00838B]" />
                  <span>
                    {isAr ? 'نموذج إضافة كتالوج جديد' : 'Add New Catalog'}
                  </span>
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    {isAr ? 'عنوان الكتالوج *' : 'Catalog Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newCatalogTitleAr}
                    onChange={(e) => setNewCatalogTitleAr(e.target.value)}
                    placeholder={
                      isAr
                        ? 'مثال: الكتالوج الهندسي الشامل لمعدات Falcons 2026'
                        : 'e.g. Falcons 2026 Master Catalog'
                    }
                    className="w-full bg-white border border-[#D6CEBF] rounded-xl px-3.5 py-2 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'الماركة' : 'Brand'}
                    </label>
                    <select
                      value={newCatalogBrand}
                      onChange={(e) =>
                        setNewCatalogBrand(e.target.value as BrandId | 'ALL')
                      }
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-2 text-xs font-bold text-[#18181B]"
                    >
                      <option value="ALL">FALCONS & OKHR</option>
                      <option value="FALCONS">FALCONS</option>
                      <option value="OKHR">OKHR</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'رقم الإصدار' : 'Edition'}
                    </label>
                    <input
                      type="text"
                      value={newCatalogEdition}
                      onChange={(e) => setNewCatalogEdition(e.target.value)}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-2 text-xs text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'عدد الصفحات' : 'Pages'}
                    </label>
                    <input
                      type="text"
                      value={newCatalogPages}
                      onChange={(e) => setNewCatalogPages(e.target.value)}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-2 text-xs text-[#18181B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    {isAr ? 'وصف مختصر لمحتوى الكتالوج' : 'Catalog Subtitle'}
                  </label>
                  <textarea
                    rows={2}
                    value={newCatalogSubtitleAr}
                    onChange={(e) => setNewCatalogSubtitleAr(e.target.value)}
                    placeholder={
                      isAr
                        ? 'مثال: يضم كافة ماكينات اللحام والمثاقب اللاسلكية وأطقم العدد مع جداول المواصفات...'
                        : 'Brief description of included product lines...'
                    }
                    className="w-full bg-white border border-[#D6CEBF] rounded-xl p-3 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#18181B]">
                    {isAr
                      ? 'رابط ملف الكتالوج (PDF / Google Drive) أو ارفع ملفاً من جهازك:'
                      : 'Catalog File URL or Upload PDF from Device:'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCatalogFileUrl}
                      onChange={(e) => setNewCatalogFileUrl(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="flex-1 bg-white border border-[#D6CEBF] rounded-xl px-3 py-2 text-xs font-mono-tabular text-[#18181B]"
                    />
                    <input
                      ref={catalogFileInputRef}
                      type="file"
                      accept=".pdf,image/*"
                      onChange={handleCatalogFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => catalogFileInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-white border border-[#D6CEBF] hover:border-[#00838B] text-xs font-semibold text-[#18181B] flex items-center gap-1.5 shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#00838B]" />
                      <span>{isAr ? 'رفع ملف' : 'Upload'}</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {isAr
                      ? 'حفظ وإضافة الكتالوج في الموقع'
                      : 'Save & Publish Catalog'}
                  </span>
                </button>
              </form>

              {/* Existing Catalogs List */}
              <div className="lg:col-span-7 space-y-3">
                {catalogDocs.map((doc, idx) => (
                  <div
                    key={doc.id}
                    className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#18181B] text-[#00838B] text-[11px] font-mono-tabular font-bold">
                          {doc.brand}
                        </span>
                        <span className="text-xs font-mono-tabular text-[#78716C]">
                          {doc.edition} · {doc.pagesCount}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...catalogDocs];
                            next[idx] = { ...doc, active: !doc.active };
                            onUpdateCatalogDocs(next);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                            doc.active
                              ? 'bg-[#00838B]/20 text-[#18181B] border border-[#00838B]'
                              : 'bg-white text-[#78716C] border border-[#D6CEBF]'
                          }`}
                        >
                          {doc.active
                            ? isAr
                              ? 'ظاهر في المتجر ✓'
                              : 'Visible ✓'
                            : isAr
                              ? 'مخفي'
                              : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCatalogDocs(
                              catalogDocs.filter((c) => c.id !== doc.id)
                            )
                          }
                          aria-label={`Delete catalog ${doc.titleAr}`}
                          className="p-1.5 text-[#78716C] hover:text-[#991B1B]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={doc.titleAr}
                        onChange={(e) => {
                          const next = [...catalogDocs];
                          next[idx] = {
                            ...doc,
                            titleAr: e.target.value,
                            titleEn: e.target.value,
                          };
                          onUpdateCatalogDocs(next);
                        }}
                        className="bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-bold text-[#18181B]"
                      />
                      <input
                        type="text"
                        value={doc.fileUrl}
                        onChange={(e) => {
                          const next = [...catalogDocs];
                          next[idx] = { ...doc, fileUrl: e.target.value };
                          onUpdateCatalogDocs(next);
                        }}
                        placeholder="رابط ملف الكتالوج..."
                        className="bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-mono-tabular text-[#57534E]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 2. HOME PAGE PROMOTIONAL BANNER SLIDES (الشريط الإعلاني الترويجي في الصفحة الرئيسية) */}
          <div className="bg-white border border-[#E6E1D6] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFECE6]">
              <div>
                <span className="text-xs font-mono-tabular uppercase tracking-wider text-[#00838B] font-bold block mb-1">
                  {isAr
                    ? 'الشريط الإعلاني الترويجي · HOME PROMOTIONAL BANNER'
                    : 'HOME PROMOTIONAL BANNER'}
                </span>
                <h2 className="text-xl font-bold text-[#18181B]">
                  {isAr
                    ? 'إدارة الشريط الإعلاني المتحرك في الصفحة الرئيسية'
                    : 'Manage Home Page Promotional Banner Carousel'}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleAddPromoBanner}
                className="lg:col-span-5 bg-[#FAF9F5] border border-[#E6E1D6] rounded-2xl p-5 space-y-3.5"
              >
                <h3 className="text-sm font-bold text-[#18181B]">
                  {isAr
                    ? 'إضافة شريحة إعلانية جديدة للشريط الرئيسي'
                    : 'Add New Promotional Banner Slide'}
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'الشارة العلوية' : 'Top Badge'}
                    </label>
                    <input
                      type="text"
                      value={newBannerBadgeAr}
                      onChange={(e) => setNewBannerBadgeAr(e.target.value)}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'كود التمييز الجانبي' : 'Highlight Tag'}
                    </label>
                    <input
                      type="text"
                      value={newBannerHighlightCode}
                      onChange={(e) =>
                        setNewBannerHighlightCode(e.target.value)
                      }
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-mono-tabular font-bold text-[#18181B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#78716C] mb-1">
                    {isAr ? 'رابط صورة الخلفية (اختياري)' : 'Background image URL (optional)'}
                  </label>
                  <input
                    type="url"
                    value={newBannerImageUrl}
                    onChange={(e) => setNewBannerImageUrl(e.target.value)}
                    placeholder="https://…"
                    className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs text-[#18181B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    {isAr ? 'عنوان الإعلان الرئيسي *' : 'Banner Headline *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newBannerTitleAr}
                    onChange={(e) => setNewBannerTitleAr(e.target.value)}
                    placeholder={
                      isAr
                        ? 'مثال: عروض خاصة على ماكينات اللحام الصناعية ومثاقب الشحن...'
                        : 'e.g. Seasonal discounts on industrial inverters...'
                    }
                    className="w-full bg-white border border-[#D6CEBF] rounded-xl px-3.5 py-2 text-xs font-bold text-[#18181B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    {isAr ? 'النص التفصيلي للإعلان' : 'Banner Subtitle'}
                  </label>
                  <textarea
                    rows={2}
                    value={newBannerSubtitleAr}
                    onChange={(e) => setNewBannerSubtitleAr(e.target.value)}
                    placeholder={
                      isAr
                        ? 'تفاصيل الحملة أو العرض الترويجي...'
                        : 'Campaign details...'
                    }
                    className="w-full bg-white border border-[#D6CEBF] rounded-xl p-2.5 text-xs text-[#18181B]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'نص زر الإجراء' : 'Button Text'}
                    </label>
                    <input
                      type="text"
                      value={newBannerCtaAr}
                      onChange={(e) => setNewBannerCtaAr(e.target.value)}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'يوجه إلى صفحة' : 'Target Page'}
                    </label>
                    <select
                      value={newBannerTargetPage}
                      onChange={(e) =>
                        setNewBannerTargetPage(e.target.value as PageId)
                      }
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs text-[#18181B]"
                    >
                      <option value="offers">
                        {isAr ? 'أفضل العروض' : 'Best Offers'}
                      </option>
                      <option value="products">
                        {isAr ? 'المنتجات' : 'Products'}
                      </option>
                      <option value="branches">
                        {isAr ? 'الفروع' : 'Branches'}
                      </option>
                      <option value="contact">
                        {isAr ? 'اتصل بنا' : 'Contact'}
                      </option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4 text-[#00838B]" />
                  <span>
                    {isAr
                      ? 'إضافة الشريحة للشريط الإعلاني'
                      : 'Add Promo Banner Slide'}
                  </span>
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {promoBanners.map((slide, sIdx) => (
                  <div
                    key={slide.id}
                    className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-2xl p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono-tabular font-bold text-[#00838B]">
                        {slide.badgeAr} · {slide.highlightCode}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdatePromoBanners(
                            promoBanners.filter((b) => b.id !== slide.id)
                          )
                        }
                        className="p-1 text-[#78716C] hover:text-[#991B1B]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={slide.titleAr}
                      onChange={(e) => {
                        const next = [...promoBanners];
                        next[sIdx] = {
                          ...slide,
                          titleAr: e.target.value,
                          titleEn: e.target.value,
                        };
                        onUpdatePromoBanners(next);
                      }}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-bold text-[#18181B]"
                    />
                    <input
                      type="text"
                      value={slide.subtitleAr}
                      onChange={(e) => {
                        const next = [...promoBanners];
                        next[sIdx] = {
                          ...slide,
                          subtitleAr: e.target.value,
                          subtitleEn: e.target.value,
                        };
                        onUpdatePromoBanners(next);
                      }}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs text-[#57534E]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. BOTTOM MARKETING POSTS MANAGER (قسم إضافة وإدارة البوستات التسويقية السفلية) */}
          <div className="bg-white border border-[#00838B] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFECE6]">
              <div>
                <span className="text-xs font-mono-tabular uppercase tracking-wider text-[#00838B] font-bold block mb-1">
                  {isAr
                    ? 'استوديو البوستات التسويقية السفلية · MARKETING POSTS STUDIO'
                    : 'BOTTOM MARKETING POSTS STUDIO'}
                </span>
                <h2 className="text-xl font-bold text-[#18181B]">
                  {isAr
                    ? 'إضافة وإدارة البوستات التسويقية في القسم السفلي للصفحة الرئيسية'
                    : 'Create & Manage Bottom Marketing Posts on Home Page'}
                </h2>
                <p className="text-xs text-[#57534E] mt-1">
                  {isAr
                    ? 'أنشئ بوستات تسويقية احترافية مع صورة المنتج، النص الترويجي، وربط مباشر بالموديل ليظهر في القسم السفلي للرئيسية.'
                    : 'Publish luxury marketing posts with product photos, promotional copy, and direct model links.'}
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#E6E1D6] text-xs font-mono-tabular font-bold text-[#18181B] shrink-0">
                {isAr
                  ? `${marketingPosts.length} بوستات منشورة`
                  : `${marketingPosts.length} Published Posts`}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Create Marketing Post Form */}
              <form
                onSubmit={handleAddMarketingPost}
                className="lg:col-span-5 bg-[#FAF9F5] border border-[#E6E1D6] rounded-2xl p-5 space-y-4"
              >
                <h3 className="text-sm font-bold text-[#18181B] flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-[#00838B]" />
                  <span>
                    {isAr
                      ? 'إضافة بوست تسويقي جديد'
                      : 'Create New Marketing Post'}
                  </span>
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'وسم البوست (Tag)' : 'Post Tag'}
                    </label>
                    <input
                      type="text"
                      value={newPostTagAr}
                      onChange={(e) => setNewPostTagAr(e.target.value)}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'الماركة' : 'Brand'}
                    </label>
                    <select
                      value={newPostBrand}
                      onChange={(e) =>
                        setNewPostBrand(e.target.value as BrandId | 'DUAL')
                      }
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-bold text-[#18181B]"
                    >
                      <option value="FALCONS">FALCONS</option>
                      <option value="OKHR">OKHR</option>
                      <option value="DUAL">FALCONS & OKHR</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    {isAr ? 'عنوان البوست التسويقي *' : 'Marketing Post Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newPostTitleAr}
                    onChange={(e) => setNewPostTitleAr(e.target.value)}
                    placeholder={
                      isAr
                        ? 'مثال: قوة استثنائية في ورشتك مع ماكينة اللحام MIG-250...'
                        : 'e.g. Unmatched Workshop Power with MIG-250...'
                    }
                    className="w-full bg-white border border-[#D6CEBF] rounded-xl px-3.5 py-2 text-xs font-bold text-[#18181B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    {isAr ? 'النص التسويقي للبوست *' : 'Marketing Copy *'}
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={newPostContentAr}
                    onChange={(e) => setNewPostContentAr(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اكتب النص الترويجي ومميزات المعدة أو العرض للعملاء والتجار...'
                        : 'Write the promotional story and key benefits...'
                    }
                    className="w-full bg-white border border-[#D6CEBF] rounded-xl p-3 text-xs text-[#18181B]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'موديل المنتج المرتبط' : 'Linked Model Code'}
                    </label>
                    <input
                      type="text"
                      value={newPostModelCode}
                      onChange={(e) => setNewPostModelCode(e.target.value)}
                      placeholder="مثال: MIG-250 أو JM125X"
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-mono-tabular font-bold text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'نص زر البوست' : 'CTA Button Label'}
                    </label>
                    <input
                      type="text"
                      value={newPostCtaAr}
                      onChange={(e) => setNewPostCtaAr(e.target.value)}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs text-[#18181B]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#18181B]">
                    {isAr
                      ? 'صورة البوست (رابط Google Drive أو رفع صورة من جهازك):'
                      : 'Post Image (Google Drive URL or Upload):'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPostImageUrl}
                      onChange={(e) => setNewPostImageUrl(e.target.value)}
                      placeholder={
                        isAr
                          ? 'اتركه فارغاً لاستخدام صورة الموديل تلقائياً'
                          : 'Leave empty to use linked model photo'
                      }
                      className="flex-1 bg-white border border-[#D6CEBF] rounded-xl px-3 py-2 text-xs font-mono-tabular text-[#18181B]"
                    />
                    <input
                      ref={postImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePostImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => postImageInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-white border border-[#D6CEBF] hover:border-[#00838B] text-xs font-semibold text-[#18181B] flex items-center gap-1.5 shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#00838B]" />
                      <span>{isAr ? 'رفع صورة' : 'Upload'}</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {isAr
                      ? 'نشر البوست التسويقي في الصفحة الرئيسية'
                      : 'Publish Marketing Post to Home Page'}
                  </span>
                </button>
              </form>

              {/* Existing Marketing Posts List */}
              <div className="lg:col-span-7 space-y-4">
                {marketingPosts.map((post, pIdx) => (
                  <div
                    key={post.id}
                    className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start"
                  >
                    {post.imageUrl && (
                      <div className="w-24 h-24 rounded-xl bg-white border border-[#E6E1D6] p-2 shrink-0 flex items-center justify-center overflow-hidden">
                        <img
                          src={post.imageUrl}
                          alt={post.titleAr}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div className="flex-1 space-y-2 w-full">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono-tabular font-bold text-[#00838B]">
                          {post.tagAr} · {post.brand}{' '}
                          {post.linkedModelCode
                            ? `(${post.linkedModelCode})`
                            : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateMarketingPosts(
                              marketingPosts.filter((m) => m.id !== post.id)
                            )
                          }
                          aria-label={`Delete post ${post.titleAr}`}
                          className="p-1 text-[#78716C] hover:text-[#991B1B]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={post.titleAr}
                        onChange={(e) => {
                          const next = [...marketingPosts];
                          next[pIdx] = {
                            ...post,
                            titleAr: e.target.value,
                            titleEn: e.target.value,
                          };
                          onUpdateMarketingPosts(next);
                        }}
                        className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-bold text-[#18181B]"
                      />
                      <textarea
                        rows={2}
                        value={post.contentAr}
                        onChange={(e) => {
                          const next = [...marketingPosts];
                          next[pIdx] = {
                            ...post,
                            contentAr: e.target.value,
                            contentEn: e.target.value,
                          };
                          onUpdateMarketingPosts(next);
                        }}
                        className="w-full bg-white border border-[#D6CEBF] rounded-lg p-2 text-xs text-[#57534E]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
       * TAB 03: GOOGLE DRIVE PHOTOS & AI VISION AUTO-EXTRACTOR
       * ==================================================================== */}
      {activeTab === 'vision-drive' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-6">
            {/* Google Drive Quick Integration Box */}
            <div className="bg-white border border-[#00838B] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FolderOpen className="w-5 h-5 text-[#00838B]" />
                  <h2 className="text-base font-bold text-[#18181B]">
                    {isAr
                      ? `مجلد Google Drive الرئيسي المرفوع (${products.length} منتجاً بصورة مخصصة لكل منتج)`
                      : `Synced Google Drive Master Folder (${products.length} Individual Products)`}
                  </h2>
                </div>
                <span className="text-[11px] font-mono-tabular text-[#15803D] font-bold">
                  ✓ {products.length} Products Synced
                </span>
              </div>

              <p className="text-xs text-[#57534E] leading-relaxed">
                {isAr
                  ? `تم مسح وربط كافة صور المنتجات في رابط Google Drive الخاص بكم (${products.length} منتجاً منفصلاً، صورة استوديو واحدة مخصصة لكل منتج بدقة عالية) ورفعها بالكامل في الكتالوج.`
                  : `All ${products.length} product studio PNGs in your Google Drive folder have been mapped 1-to-1 into individual products (1 dedicated image per product) and loaded into the catalog.`}
              </p>

              <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between font-mono-tabular">
                  <span className="text-[#78716C]">
                    {isAr ? 'معرف المجلد الرئيسي:' : 'Master Folder ID:'}
                  </span>
                  <a
                    href={OFFICIAL_DRIVE_MAIN_FOLDER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#00838B] font-bold hover:underline"
                  >
                    {OFFICIAL_DRIVE_MAIN_FOLDER_ID} ↗
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenDriveModal()}
                className="w-full py-3 px-4 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <FolderOpen className="w-4 h-4 text-[#00838B]" />
                <span>
                  {isAr
                    ? `فتح مستعرض صور Google Drive (${products.length} صورة منتج)`
                    : `Open Google Drive Photo Browser (${products.length} Images)`}
                </span>
              </button>
            </div>

            {/* AI Vision Uploader */}
            <div className="bg-white border border-[#E6E1D6] rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#18181B]">
                  {isAr
                    ? 'الإضافة بالصورة أو الكتالوج (AI Vision)'
                    : 'AI Vision Box & Catalog Auto-Extractor'}
                </h2>
                <p className="text-xs text-[#78716C] mt-1">
                  {isAr
                    ? 'ارفع صورة العلبة أو صفحة الكتالوج ليقوم Gemini باستخراج الاسم، الموديل، وجدول المواصفات.'
                    : 'Upload a packaging box or catalog scan to auto-extract technical specifications.'}
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageFileSelect}
                className="hidden"
              />

              <div className="border-2 border-dashed border-[#D6CEBF] hover:border-[#00838B] rounded-xl p-6 text-center bg-[#FAF9F5] transition-colors">
                <Camera className="w-8 h-8 text-[#00838B] mx-auto mb-2.5" />
                <p className="text-xs font-semibold text-[#18181B] mb-3">
                  {isAr
                    ? 'اختر صورة المنتج من جهازك أو التقط صورة للكرتونة'
                    : 'Select a product photo from device'}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-lg bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold transition-colors"
                >
                  {isAr ? 'رفع صورة من الجهاز' : 'Upload Image File'}
                </button>
              </div>

              <div>
                <label
                  htmlFor="vision-hint-input"
                  className="block text-xs font-medium text-[#57534E] mb-1.5"
                >
                  {isAr
                    ? 'ملاحظة مساعدة اختيارية (السعر أو العرض):'
                    : 'Optional Price or Offer Note:'}
                </label>
                <input
                  id="vision-hint-input"
                  type="text"
                  value={visionHint}
                  onChange={(e) => setVisionHint(e.target.value)}
                  placeholder={
                    isAr
                      ? 'مثال: السعر 82 دولار مع كفالة سنة'
                      : 'e.g. Retail price $82 with 1-year warranty'
                  }
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3.5 py-2 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                />
              </div>

              <div className="pt-3 border-t border-[#F3F1EC]">
                <p className="text-xs font-semibold text-[#57534E] mb-2">
                  {isAr
                    ? 'أو جرب الاستخراج الفوري من نماذج علب وكتالوجات جاهزة:'
                    : 'Or test instant extraction with sample catalog scans:'}
                </p>
                <div className="space-y-2">
                  {SAMPLE_VISION_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        runVisionExtraction(null, 'image/jpeg', preset.hint)
                      }
                      className="w-full text-start p-3 rounded-lg bg-[#FAF9F5] hover:bg-[#F3F1EC] border border-[#E6E1D6] text-xs font-medium text-[#18181B] flex items-center justify-between transition-colors"
                    >
                      <span>{isAr ? preset.labelAr : preset.labelEn}</span>
                      <span className="text-[#00838B] font-semibold whitespace-nowrap shrink-0">
                        {isAr ? 'تحليل بالذكاء الاصطناعي ←' : 'Analyze →'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">{renderDraftPreviewCard()}</div>
        </div>
      )}

      {/* ====================================================================
       * TAB 2: ONE-LINE PROMPT & FULL PRODUCT / OFFER EDITOR
       * ==================================================================== */}
      {activeTab === 'products-offers' && (
        <div className="space-y-10">
          {/* Top Row: One-Line Smart Generator + Draft Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 bg-white border border-[#E6E1D6] rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#18181B]">
                  {isAr
                    ? 'الإضافة السريعة بسطر واحد (أو إملاء صوتي)'
                    : 'One-Line Smart Product Generator'}
                </h2>
                <p className="text-xs text-[#78716C] mt-1">
                  {isAr
                    ? 'اكتب جملة واحدة وسيقوم الذكاء الاصطناعي ببناء بطاقة المنتج مع كافة المواصفات.'
                    : 'Write a rough 1-line note and Gemini structures the complete specification sheet.'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="one-line-textarea"
                  className="block text-xs font-semibold text-[#18181B] mb-2"
                >
                  {isAr ? 'وصف السطر الواحد للمعدة:' : 'One-Line Tool Description:'}
                </label>
                <textarea
                  id="one-line-textarea"
                  rows={3}
                  value={oneLinePrompt}
                  onChange={(e) => setOneLinePrompt(e.target.value)}
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl p-3.5 text-sm text-[#18181B] focus:outline-none focus:border-[#00838B]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => runOneLineExtraction()}
                  className="flex-1 py-3 px-5 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] font-bold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {isAr ? 'جاري التوليد الذكي...' : 'Structuring...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {isAr
                          ? 'توليد بطاقة المنتج الذكية'
                          : 'Generate Smart Product Card'}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleVoiceDictation}
                  className={`py-3 px-4 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    isListening
                      ? 'bg-[#991B1B] text-white border-[#991B1B]'
                      : 'bg-[#FAF9F5] text-[#18181B] border-[#D6CEBF] hover:border-[#18181B]'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>
                    {isListening
                      ? isAr
                        ? 'جاري الاستماع...'
                        : 'Listening...'
                      : isAr
                        ? 'إملاء صوتي'
                        : 'Voice Input'}
                  </span>
                </button>
              </div>

              <div className="pt-3 border-t border-[#F3F1EC]">
                <p className="text-xs font-semibold text-[#57534E] mb-2">
                  {isAr ? 'أمثلة سريعة جاهزة للتجربة:' : 'Quick Example Prompts:'}
                </p>
                <div className="space-y-2">
                  {SAMPLE_ONE_LINE_PROMPTS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setOneLinePrompt(sample);
                        runOneLineExtraction(sample);
                      }}
                      className="w-full text-start p-2.5 rounded-lg bg-[#FAF9F5] hover:bg-[#F3F1EC] border border-[#E6E1D6] text-xs text-[#57534E] hover:text-[#18181B] transition-colors"
                    >
                      "{sample}"
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">{renderDraftPreviewCard()}</div>
          </div>

          {/* Comprehensive Product & Offer Deep Editor */}
          <div className="bg-white border border-[#E6E1D6] rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#EFECE6]">
              <div>
                <h3 className="text-lg font-bold text-[#18181B]">
                  {isAr
                    ? 'المحرر التفصيلي الشامل للمنتجات والعروض والصور'
                    : 'Comprehensive Product, Offer & Image Editor'}
                </h3>
                <p className="text-xs text-[#78716C]">
                  {isAr
                    ? 'اختر أي منتج لتحرير اسمه، وصفه، مواصفاته الهندسية، سعر العرض قبل وبعد الخصم، أو ربطه بصورة من Google Drive.'
                    : 'Select any tool to edit all specifications, discount pricing, offer badges, or Google Drive photo.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Product Selector List */}
              <div className="lg:col-span-4 space-y-2 max-h-[520px] overflow-y-auto pe-1">
                {products.map((p) => {
                  const isSelected = editingFullProduct?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setEditingFullProduct(p)}
                      className={`w-full text-start p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-[#18181B] text-[#FAF9F5] border-[#00838B]'
                          : 'bg-[#FAF9F5] text-[#18181B] border-[#E6E1D6] hover:border-[#00838B]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono-tabular text-[#00838B] font-bold">
                          {p.brand} · {p.modelCode}
                        </div>
                        <div className="text-xs font-semibold truncate">
                          {isAr ? p.nameAr : p.nameEn}
                        </div>
                      </div>
                      <span className="text-xs font-mono-tabular font-bold shrink-0">
                        ${p.retailPrice}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Product Full Form */}
              <div className="lg:col-span-8">
                {!editingFullProduct ? (
                  <div className="h-full min-h-[320px] bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl flex flex-col items-center justify-center p-8 text-center">
                    <Edit3 className="w-8 h-8 text-[#00838B] mb-2" />
                    <p className="text-sm font-bold text-[#18181B]">
                      {isAr
                        ? 'اختر منتجاً من القائمة الجانبية لتحرير كافة تفاصيله'
                        : 'Select a product from the list to edit all fields'}
                    </p>
                  </div>
                ) : (
                  <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6E1D6]">
                      <span className="text-xs font-mono-tabular font-bold text-[#00838B]">
                        {editingFullProduct.brand} · {editingFullProduct.modelCode}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenDriveModal(editingFullProduct.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#18181B] text-[#FAF9F5] text-xs font-semibold flex items-center gap-1.5"
                        >
                          <FolderOpen className="w-3.5 h-3.5 text-[#00838B]" />
                          <span>
                            {isAr
                              ? 'اختر صورة من Google Drive'
                              : 'Pick Photo from Drive'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'العلامة التجارية' : 'Brand'}
                        </label>
                        <select
                          value={editingFullProduct.brand}
                          onChange={(e) => {
                            const updated = {
                              ...editingFullProduct,
                              brand: e.target.value as BrandId,
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-bold text-[#18181B]"
                        >
                          <option value="FALCONS">FALCONS</option>
                          <option value="OKHR">OKHR</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'رمز الموديل' : 'Model Code'}
                        </label>
                        <input
                          type="text"
                          value={editingFullProduct.modelCode}
                          onChange={(e) => {
                            const updated = {
                              ...editingFullProduct,
                              modelCode: e.target.value.toUpperCase(),
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-mono-tabular font-bold text-[#18181B]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'القسم' : 'Category'}
                        </label>
                        <select
                          value={editingFullProduct.categoryId}
                          onChange={(e) => {
                            const updated = {
                              ...editingFullProduct,
                              categoryId: e.target.value as CategoryId,
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs text-[#18181B]"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {isAr ? c.nameAr : c.nameEn}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'الاسم بالعربية' : 'Arabic Title'}
                        </label>
                        <input
                          type="text"
                          value={editingFullProduct.nameAr}
                          onChange={(e) => {
                            const updated = {
                              ...editingFullProduct,
                              nameAr: e.target.value,
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-semibold text-[#18181B]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'الاسم بالإنجليزية' : 'English Title'}
                        </label>
                        <input
                          type="text"
                          value={editingFullProduct.nameEn}
                          onChange={(e) => {
                            const updated = {
                              ...editingFullProduct,
                              nameEn: e.target.value,
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs text-[#18181B]"
                        />
                      </div>
                    </div>

                    {/* Pricing & Offer Controls */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'سعر البيع ($)' : 'Retail Price ($)'}
                        </label>
                        <input
                          type="number"
                          value={editingFullProduct.retailPrice}
                          onChange={(e) => {
                            const updated = {
                              ...editingFullProduct,
                              retailPrice: Number(e.target.value) || 1,
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-mono-tabular font-bold text-[#18181B]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'السعر قبل الخصم ($)' : 'Original Price ($)'}
                        </label>
                        <input
                          type="number"
                          value={editingFullProduct.originalPrice || ''}
                          placeholder="مثال: 95"
                          onChange={(e) => {
                            const val = e.target.value
                              ? Number(e.target.value)
                              : undefined;
                            const updated = {
                              ...editingFullProduct,
                              originalPrice: val,
                              isOffer: Boolean(
                                val && val > editingFullProduct.retailPrice
                              ),
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-mono-tabular text-[#18181B]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'عبارة العرض (عربي)' : 'Offer Badge (AR)'}
                        </label>
                        <input
                          type="text"
                          value={editingFullProduct.offerBadgeAr || ''}
                          placeholder="عرض خاص · خصم 15%"
                          onChange={(e) => {
                            const updated = {
                              ...editingFullProduct,
                              offerBadgeAr: e.target.value,
                              isOffer: Boolean(e.target.value.trim()),
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs text-[#18181B]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'أدنى كمية جملة' : 'Wholesale MOQ'}
                        </label>
                        <input
                          type="number"
                          value={editingFullProduct.wholesaleMinQty}
                          onChange={(e) => {
                            const updated = {
                              ...editingFullProduct,
                              wholesaleMinQty: Number(e.target.value) || 1,
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-mono-tabular text-[#18181B]"
                        />
                      </div>
                    </div>

                    {/* Technical Specs Fields */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'الفولتية' : 'Voltage'}
                        </label>
                        <input
                          type="text"
                          value={editingFullProduct.technicalSpecs?.voltage || ''}
                          onChange={(e) => {
                            const prevSpecs = editingFullProduct.technicalSpecs || {
                              voltage: '',
                              powerOrTorque: '',
                              rpm: '',
                              weight: '',
                              warrantyAr: 'كفالة دُسُر الذهبية',
                              warrantyEn: 'Dussur Gold Warranty',
                            };
                            const updated: Product = {
                              ...editingFullProduct,
                              technicalSpecs: {
                                ...prevSpecs,
                                voltage: e.target.value,
                              },
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-mono-tabular text-[#18181B]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'العزم / القدرة' : 'Power / Torque'}
                        </label>
                        <input
                          type="text"
                          value={editingFullProduct.technicalSpecs?.powerOrTorque || ''}
                          onChange={(e) => {
                            const prevSpecs = editingFullProduct.technicalSpecs || {
                              voltage: '',
                              powerOrTorque: '',
                              rpm: '',
                              weight: '',
                              warrantyAr: 'كفالة دُسُر الذهبية',
                              warrantyEn: 'Dussur Gold Warranty',
                            };
                            const updated: Product = {
                              ...editingFullProduct,
                              technicalSpecs: {
                                ...prevSpecs,
                                powerOrTorque: e.target.value,
                              },
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-mono-tabular text-[#18181B]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'السرعة (RPM)' : 'RPM'}
                        </label>
                        <input
                          type="text"
                          value={editingFullProduct.technicalSpecs?.rpm || ''}
                          onChange={(e) => {
                            const prevSpecs = editingFullProduct.technicalSpecs || {
                              voltage: '',
                              powerOrTorque: '',
                              rpm: '',
                              weight: '',
                              warrantyAr: 'كفالة دُسُر الذهبية',
                              warrantyEn: 'Dussur Gold Warranty',
                            };
                            const updated: Product = {
                              ...editingFullProduct,
                              technicalSpecs: {
                                ...prevSpecs,
                                rpm: e.target.value,
                              },
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-mono-tabular text-[#18181B]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#78716C] mb-1">
                          {isAr ? 'الوزن' : 'Weight'}
                        </label>
                        <input
                          type="text"
                          value={editingFullProduct.technicalSpecs?.weight || ''}
                          onChange={(e) => {
                            const prevSpecs = editingFullProduct.technicalSpecs || {
                              voltage: '',
                              powerOrTorque: '',
                              rpm: '',
                              weight: '',
                              warrantyAr: 'كفالة دُسُر الذهبية',
                              warrantyEn: 'Dussur Gold Warranty',
                            };
                            const updated: Product = {
                              ...editingFullProduct,
                              technicalSpecs: {
                                ...prevSpecs,
                                weight: e.target.value,
                              },
                            };
                            setEditingFullProduct(updated);
                            onUpdateProduct(updated);
                          }}
                          className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-mono-tabular text-[#18181B]"
                        />
                      </div>
                    </div>

                    {/* Direct Image / Google Drive URL Input */}
                    <div>
                      <label className="block text-[11px] text-[#78716C] mb-1">
                        {isAr
                          ? 'رابط صورة المنتج أو رابط مشاركة Google Drive:'
                          : 'Custom Image URL or Shared Google Drive Link:'}
                      </label>
                      <input
                        type="text"
                        value={editingFullProduct.customImageUrl || ''}
                        placeholder="https://drive.google.com/file/d/... أو اتركه فارغاً للرسم الهندسي"
                        onChange={(e) => {
                          const raw = e.target.value;
                          const converted = raw
                            ? convertDriveLinkToImageUrl(raw)
                            : undefined;
                          const updated = {
                            ...editingFullProduct,
                            customImageUrl: converted,
                          };
                          setEditingFullProduct(updated);
                          onUpdateProduct(updated);
                        }}
                        className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-mono-tabular text-[#18181B]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#78716C] mb-1">
                        {isAr ? 'الوصف التسويقي (عربي)' : 'Marketing Description (AR)'}
                      </label>
                      <textarea
                        rows={2}
                        value={editingFullProduct.descriptionAr}
                        onChange={(e) => {
                          const updated = {
                            ...editingFullProduct,
                            descriptionAr: e.target.value,
                          };
                          setEditingFullProduct(updated);
                          onUpdateProduct(updated);
                        }}
                        className="w-full bg-white border border-[#D6CEBF] rounded-lg p-2.5 text-xs text-[#18181B]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
       * TAB 3: BULK CSV/EXCEL & QUICK INLINE SPREADSHEET GRID
       * ==================================================================== */}
      {activeTab === 'grid' && (
        <div className="bg-white border border-[#E6E1D6] rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-[#E6E1D6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#18181B]">
                {isAr
                  ? `جدول التعديل السريع للكتالوج (${products.length} منتج)`
                  : `Quick Spreadsheet Catalog Editor (${products.length} items)`}
              </h2>
              <p className="text-xs text-[#78716C] mt-0.5">
                {isAr
                  ? 'عدّل الأسعار، العروض، رموز الموديلات، الصور من Drive، أو حالة التوفر مباشرة.'
                  : 'Edit retail prices, offer status, Drive images, or stock availability inline.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={csvImportRef}
                type="file"
                accept=".csv,.json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => csvImportRef.current?.click()}
                className="px-3.5 py-2 rounded-lg bg-[#FAF9F5] hover:bg-[#F3F1EC] border border-[#D6CEBF] text-xs font-semibold text-[#18181B] flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5 text-[#00838B]" />
                <span>{isAr ? 'استيراد CSV / JSON' : 'Import CSV / JSON'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportCSV}
                className="px-3.5 py-2 rounded-lg bg-[#FAF9F5] hover:bg-[#F3F1EC] border border-[#D6CEBF] text-xs font-semibold text-[#18181B] flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-[#00838B]" />
                <span>{isAr ? 'تصدير CSV (Excel)' : 'Export CSV'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportJSON}
                className="px-3.5 py-2 rounded-lg bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-[#00838B]" />
                <span>{isAr ? 'تصدير JSON' : 'Export JSON'}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start text-xs min-w-[960px]">
              <thead>
                <tr className="bg-[#F3F1EC] border-b border-[#E6E1D6] text-[#57534E]">
                  <th className="py-3 px-3 font-semibold">
                    {isAr ? 'الموديل' : 'Model'}
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    {isAr ? 'الماركة' : 'Brand'}
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    {isAr ? 'اسم المنتج (عربي)' : 'Product Title (AR)'}
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    {isAr ? 'السعر ($)' : 'Price ($)'}
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    {isAr ? 'قبل الخصم ($)' : 'Was ($)'}
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    {isAr ? 'ضمن العروض' : 'Offer'}
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    {isAr ? 'صورة Drive' : 'Drive Photo'}
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    {isAr ? 'المخزون' : 'Stock'}
                  </th>
                  <th className="py-3 px-3 font-semibold text-center">
                    {isAr ? 'حذف' : 'Delete'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F1EC]">
                {products.map((prod) => (
                  <tr
                    key={prod.id}
                    className="hover:bg-[#FAF9F5]/80 transition-colors"
                  >
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        aria-label={`Model code for ${prod.nameAr}`}
                        value={prod.modelCode}
                        onChange={(e) =>
                          onUpdateProduct({
                            ...prod,
                            modelCode: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-24 bg-[#FAF9F5] border border-[#D6CEBF] rounded px-2 py-1 font-mono-tabular font-bold text-[#18181B]"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        aria-label={`Brand for ${prod.nameAr}`}
                        value={prod.brand}
                        onChange={(e) =>
                          onUpdateProduct({
                            ...prod,
                            brand: e.target.value as BrandId,
                          })
                        }
                        className="bg-[#FAF9F5] border border-[#D6CEBF] rounded px-2 py-1 font-mono-tabular font-semibold text-[#18181B]"
                      >
                        <option value="FALCONS">FALCONS</option>
                        <option value="OKHR">OKHR</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        aria-label={`Arabic name for ${prod.modelCode}`}
                        value={prod.nameAr}
                        onChange={(e) =>
                          onUpdateProduct({
                            ...prod,
                            nameAr: e.target.value,
                          })
                        }
                        className="w-full min-w-[200px] bg-[#FAF9F5] border border-[#D6CEBF] rounded px-2.5 py-1 text-[#18181B] font-medium"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        min={1}
                        aria-label={`Price for ${prod.modelCode}`}
                        value={prod.retailPrice}
                        onChange={(e) =>
                          onUpdateProduct({
                            ...prod,
                            retailPrice: Math.max(
                              1,
                              Number(e.target.value) || 1
                            ),
                          })
                        }
                        className="w-16 bg-[#FAF9F5] border border-[#D6CEBF] rounded px-2 py-1 font-mono-tabular font-bold text-[#18181B]"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        aria-label={`Original price for ${prod.modelCode}`}
                        value={prod.originalPrice || ''}
                        placeholder="—"
                        onChange={(e) =>
                          onUpdateProduct({
                            ...prod,
                            originalPrice: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        className="w-16 bg-[#FAF9F5] border border-[#D6CEBF] rounded px-2 py-1 font-mono-tabular text-[#78716C]"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProduct({
                            ...prod,
                            isOffer: !prod.isOffer,
                          })
                        }
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          prod.isOffer
                            ? 'bg-[#00838B] text-white'
                            : 'bg-[#FAF9F5] text-[#78716C] border border-[#D6CEBF]'
                        }`}
                      >
                        {prod.isOffer
                          ? isAr
                            ? 'عرض نشط ★'
                            : 'Active Offer ★'
                          : isAr
                            ? 'عادي'
                            : 'Standard'}
                      </button>
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => onOpenDriveModal(prod.id)}
                        className="px-2.5 py-1 rounded bg-[#FAF9F5] hover:bg-[#F3F1EC] border border-[#D6CEBF] text-[11px] font-semibold text-[#18181B] flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <FolderOpen className="w-3 h-3 text-[#00838B]" />
                        <span>
                          {prod.customImageUrl
                            ? isAr
                              ? 'تغيير الصورة'
                              : 'Change Photo'
                            : isAr
                              ? 'ربط من Drive'
                              : 'Link Drive'}
                        </span>
                      </button>
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProduct({
                            ...prod,
                            inStock: !prod.inStock,
                          })
                        }
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          prod.inStock
                            ? 'bg-[#F3F1EC] text-[#18181B] border border-[#D6CEBF]'
                            : 'bg-[#991B1B]/10 text-[#991B1B] border border-[#991B1B]/30'
                        }`}
                      >
                        {prod.inStock
                          ? isAr
                            ? 'متوفر'
                            : 'In Stock'
                          : isAr
                            ? 'نفد'
                            : 'Out'}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(prod.id)}
                        aria-label={`Delete ${prod.modelCode}`}
                        className="p-1.5 text-[#78716C] hover:text-[#991B1B] transition-colors"
                      >
                        <Trash2 className="w-4 h-4 mx-auto" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ====================================================================
       * TAB 4: BRANDS (FALCONS & OKHR) & CONTRACTOR BUNDLES CMS
       * ==================================================================== */}
      {activeTab === 'brands-bundles' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {brandConfigs.map((brand, bIdx) => (
              <div
                key={brand.id}
                className="bg-white border border-[#E6E1D6] rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#EFECE6]">
                  <span className="text-lg font-bold font-mono-tabular text-[#18181B]">
                    {brand.name}
                  </span>
                  <span className="text-xs text-[#00838B] font-semibold">
                    {isAr ? 'إعدادات العلامة التجارية' : 'Brand CMS'}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    {isAr ? 'الشعار الترويجي (عربي)' : 'Tagline (Arabic)'}
                  </label>
                  <input
                    type="text"
                    value={brand.taglineAr}
                    onChange={(e) => {
                      const next = [...brandConfigs];
                      next[bIdx] = { ...brand, taglineAr: e.target.value };
                      onUpdateBrandConfigs(next);
                    }}
                    className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs text-[#18181B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    {isAr ? 'الوصف الهندسي للعلامة (عربي)' : 'Brand Overview (Arabic)'}
                  </label>
                  <textarea
                    rows={3}
                    value={brand.descriptionAr}
                    onChange={(e) => {
                      const next = [...brandConfigs];
                      next[bIdx] = { ...brand, descriptionAr: e.target.value };
                      onUpdateBrandConfigs(next);
                    }}
                    className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg p-3 text-xs text-[#18181B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    {isAr ? 'سياسة الكفالة والضمان' : 'Warranty Highlight'}
                  </label>
                  <input
                    type="text"
                    value={brand.warrantyHighlightAr}
                    onChange={(e) => {
                      const next = [...brandConfigs];
                      next[bIdx] = {
                        ...brand,
                        warrantyHighlightAr: e.target.value,
                      };
                      onUpdateBrandConfigs(next);
                    }}
                    className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs text-[#18181B]"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Contractor Bundles Editor */}
          <div className="bg-white border border-[#E6E1D6] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#18181B]">
                  {isAr
                    ? 'إدارة حزم العروض المتكاملة (صفحة أفضل العروض)'
                    : 'Manage Contractor Combo Bundles'}
                </h3>
                <p className="text-xs text-[#78716C]">
                  {isAr
                    ? 'عدّل أسعار وعناوين الحزم المعروضة في صفحة أفضل العروض.'
                    : 'Edit bundle titles, pricing, and savings badges.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {bundles.map((bundle, idx) => (
                <div
                  key={bundle.id}
                  className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-mono-tabular font-bold text-[#00838B]">
                    <span>{bundle.code}</span>
                    <span>{bundle.brand}</span>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'عنوان الحزمة' : 'Bundle Title'}
                    </label>
                    <input
                      type="text"
                      value={bundle.titleAr}
                      onChange={(e) => {
                        const next = [...bundles];
                        next[idx] = { ...bundle, titleAr: e.target.value };
                        onUpdateBundles(next);
                      }}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#18181B]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-[#78716C] mb-1">
                        {isAr ? 'سعر العرض ($)' : 'Bundle Price ($)'}
                      </label>
                      <input
                        type="number"
                        value={bundle.bundlePrice}
                        onChange={(e) => {
                          const next = [...bundles];
                          next[idx] = {
                            ...bundle,
                            bundlePrice: Number(e.target.value) || 100,
                          };
                          onUpdateBundles(next);
                        }}
                        className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-1.5 text-xs font-mono-tabular font-bold text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#78716C] mb-1">
                        {isAr ? 'السعر الأصلي ($)' : 'Regular Price ($)'}
                      </label>
                      <input
                        type="number"
                        value={bundle.regularPrice}
                        onChange={(e) => {
                          const next = [...bundles];
                          next[idx] = {
                            ...bundle,
                            regularPrice: Number(e.target.value) || 120,
                          };
                          onUpdateBundles(next);
                        }}
                        className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-1.5 text-xs font-mono-tabular text-[#78716C]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
       * TAB 5: SITE CONTENT (HERO, ABOUT US) & BRANCHES CMS
       * ==================================================================== */}
      {activeTab === 'cms-branches' && (
        <div className="space-y-8">
          {/* Site Content Editor */}
          <div className="bg-white border border-[#E6E1D6] rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="text-lg font-bold text-[#18181B]">
              {isAr
                ? 'تحرير نصوص الواجهة الرئيسية وصفحة من نحن والتواصل'
                : 'Edit Storefront Hero, About Us & Contact Info'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#18181B] mb-1">
                  {isAr ? 'العنوان الرئيسي للواجهة (عربي)' : 'Hero Headline (AR)'}
                </label>
                <input
                  type="text"
                  value={siteConfig.heroTitleAr}
                  onChange={(e) =>
                    onUpdateSiteConfig({
                      ...siteConfig,
                      heroTitleAr: e.target.value,
                    })
                  }
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3.5 py-2 text-xs font-bold text-[#18181B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18181B] mb-1">
                  {isAr ? 'العنوان الرئيسي للواجهة (إنجليزي)' : 'Hero Headline (EN)'}
                </label>
                <input
                  type="text"
                  value={siteConfig.heroTitleEn}
                  onChange={(e) =>
                    onUpdateSiteConfig({
                      ...siteConfig,
                      heroTitleEn: e.target.value,
                    })
                  }
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3.5 py-2 text-xs text-[#18181B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1">
                {isAr ? 'الوصف الترحيبي في الرئيسية (عربي)' : 'Hero Subtitle (AR)'}
              </label>
              <textarea
                rows={2}
                value={siteConfig.heroSubtitleAr}
                onChange={(e) =>
                  onUpdateSiteConfig({
                    ...siteConfig,
                    heroSubtitleAr: e.target.value,
                  })
                }
                className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg p-3 text-xs text-[#18181B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1">
                {isAr ? 'قصة شركة دُسُر في صفحة من نحن (عربي)' : 'About Us Story (AR)'}
              </label>
              <textarea
                rows={3}
                value={siteConfig.aboutStoryAr}
                onChange={(e) =>
                  onUpdateSiteConfig({
                    ...siteConfig,
                    aboutStoryAr: e.target.value,
                  })
                }
                className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg p-3 text-xs text-[#18181B]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#18181B] mb-1">
                  {isAr ? 'ساعات العمل الرسمية' : 'Working Hours'}
                </label>
                <input
                  type="text"
                  value={siteConfig.workingHoursAr}
                  onChange={(e) =>
                    onUpdateSiteConfig({
                      ...siteConfig,
                      workingHoursAr: e.target.value,
                    })
                  }
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs text-[#18181B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18181B] mb-1">
                  {isAr ? 'البريد الإلكتروني الرسمي' : 'Official Email'}
                </label>
                <input
                  type="email"
                  value={siteConfig.officialEmail}
                  onChange={(e) =>
                    onUpdateSiteConfig({
                      ...siteConfig,
                      officialEmail: e.target.value,
                    })
                  }
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-mono-tabular text-[#18181B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18181B] mb-1">
                  {isAr ? 'رقم واتساب المركزي' : 'Primary WhatsApp'}
                </label>
                <input
                  type="text"
                  value={siteConfig.primaryWhatsapp}
                  onChange={(e) =>
                    onUpdateSiteConfig({
                      ...siteConfig,
                      primaryWhatsapp: e.target.value,
                    })
                  }
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-mono-tabular text-[#18181B]"
                />
              </div>
            </div>
          </div>

          {/* Branches Editor */}
          <div className="bg-white border border-[#E6E1D6] rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#18181B]">
                {isAr
                  ? 'إدارة وتحرير الفروع المعتمدة'
                  : 'Manage & Edit Official Branches'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  const newBranch: BranchInfo = {
                    id: `branch-${Date.now()}`,
                    cityAr: 'فرع جديد — محافظة ...',
                    cityEn: 'New Showroom Branch',
                    addressAr: 'العنوان التفصيلي للفرع وصالة العرض',
                    addressEn: 'Detailed branch showroom address',
                    hoursAr: siteConfig.workingHoursAr,
                    hoursEn: siteConfig.workingHoursEn,
                    phone: '+963 900 140 004',
                    whatsapp: '963900140004',
                    badgeAr: 'فرع معتمد',
                    badgeEn: 'Official Branch',
                  };
                  onUpdateBranches([...branches, newBranch]);
                  showBanner(
                    isAr ? 'تمت إضافة فرع جديد بنجاح' : 'Added new branch'
                  );
                }}
                className="px-4 py-2 rounded-xl bg-[#00838B] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? 'إضافة فرع جديد' : 'Add Branch'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {branches.map((b, idx) => (
                <div
                  key={b.id}
                  className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-4 space-y-3"
                >
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'اسم المحافظة والمنطقة' : 'City & Area'}
                    </label>
                    <input
                      type="text"
                      value={b.cityAr}
                      onChange={(e) => {
                        const next = [...branches];
                        next[idx] = { ...b, cityAr: e.target.value };
                        onUpdateBranches(next);
                      }}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#18181B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#78716C] mb-1">
                      {isAr ? 'العنوان التفصيلي' : 'Address'}
                    </label>
                    <input
                      type="text"
                      value={b.addressAr}
                      onChange={(e) => {
                        const next = [...branches];
                        next[idx] = { ...b, addressAr: e.target.value };
                        onUpdateBranches(next);
                      }}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-1.5 text-xs text-[#18181B]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-[#78716C] mb-1">
                        {isAr ? 'رقم الهاتف' : 'Phone'}
                      </label>
                      <input
                        type="text"
                        value={b.phone}
                        onChange={(e) => {
                          const next = [...branches];
                          next[idx] = { ...b, phone: e.target.value };
                          onUpdateBranches(next);
                        }}
                        className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-1.5 text-xs font-mono-tabular text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#78716C] mb-1">
                        {isAr ? 'رقم واتساب' : 'WhatsApp'}
                      </label>
                      <input
                        type="text"
                        value={b.whatsapp}
                        onChange={(e) => {
                          const next = [...branches];
                          next[idx] = { ...b, whatsapp: e.target.value };
                          onUpdateBranches(next);
                        }}
                        className="w-full bg-white border border-[#D6CEBF] rounded-lg px-2.5 py-1.5 text-xs font-mono-tabular text-[#18181B]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
       * TAB 6: INQUIRIES INBOX & SECURITY SETTINGS
       * ==================================================================== */}
      {activeTab === 'inbox-security' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Customer Inquiries Inbox */}
          <div className="lg:col-span-7 bg-white border border-[#E6E1D6] rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#18181B]">
              {isAr
                ? `صندوق رسائل وطلبات العملاء (${inquiries.length})`
                : `Customer & B2B Inquiries Inbox (${inquiries.length})`}
            </h2>

            {inquiries.length === 0 ? (
              <div className="py-12 text-center bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl">
                <Inbox className="w-8 h-8 text-[#00838B] mx-auto mb-2 opacity-75" />
                <p className="text-xs text-[#78716C]">
                  {isAr
                    ? 'لا توجد رسائل واردة حالياً من صفحة "اتصل بنا".'
                    : 'No inquiries submitted from the Contact Us page yet.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#18181B]">
                        {inq.fullName}{' '}
                        {inq.companyName ? `(${inq.companyName})` : ''}
                      </span>
                      <span className="font-mono-tabular text-[#00838B]">
                        {inq.phone}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534E]">{inq.message}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-[#E6E1D6] text-[11px] text-[#78716C]">
                      <span>
                        {inq.inquiryType.toUpperCase()} · {inq.branchId}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateInquiries(
                            inquiries.filter((i) => i.id !== inq.id)
                          )
                        }
                        className="text-[#991B1B] hover:underline"
                      >
                        {isAr ? 'أرشفة / حذف' : 'Archive'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Security & Reset Settings */}
          <div className="lg:col-span-5 bg-white border border-[#E6E1D6] rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#00838B]" />
              <h2 className="text-lg font-bold text-[#18181B]">
                {isAr
                  ? 'إعدادات الأمان والنسخ الاحتياطي'
                  : 'Admin Security & Factory Reset'}
              </h2>
            </div>

            <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-4 space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-semibold text-[#18181B]">
                  {isAr
                    ? 'تفعيل قفل لوحة التحكم برمز PIN'
                    : 'Require Admin PIN to Open Dashboard'}
                </span>
                <input
                  type="checkbox"
                  checked={siteConfig.requireAdminPin}
                  onChange={(e) =>
                    onUpdateSiteConfig({
                      ...siteConfig,
                      requireAdminPin: e.target.checked,
                    })
                  }
                  className="rounded border-[#D6CEBF] text-[#18181B]"
                />
              </label>

              <div>
                <label className="block text-[11px] text-[#78716C] mb-1">
                  {isAr ? 'رمز الدخول الإداري (PIN):' : 'Admin PIN Code:'}
                </label>
                <input
                  type="text"
                  value={siteConfig.adminPin}
                  onChange={(e) =>
                    onUpdateSiteConfig({
                      ...siteConfig,
                      adminPin: e.target.value,
                    })
                  }
                  className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-mono-tabular font-bold text-[#18181B]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFECE6]">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  showBanner(
                    isAr
                      ? 'تمت استعادة البيانات الافتراضية للمتجر بنجاح'
                      : 'Restored factory default store data'
                  );
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FAF9F5] hover:bg-[#991B1B]/10 text-[#991B1B] border border-[#E6E1D6] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>
                  {isAr
                    ? 'استعادة الضبط الافتراضي للكتالوج والمحتوى'
                    : 'Restore Default Catalog & Settings'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );

  function renderDraftPreviewCard() {
    if (!draftProduct) {
      return (
        <div className="bg-white border border-[#E6E1D6] rounded-2xl p-8 text-center min-h-[380px] flex flex-col items-center justify-center">
          <Sparkles className="w-9 h-9 text-[#00838B] mb-3 opacity-80" />
          <h3 className="text-base font-bold text-[#18181B] mb-1">
            {isAr
              ? 'معاينة البطاقة الذكية المستخرجة'
              : 'Smart Extracted Product Preview'}
          </h3>
          <p className="text-xs text-[#78716C] max-w-sm">
            {isAr
              ? 'قم برفع صورة أو اختيار نموذج أو كتابة سطر واحد لتظهر هنا بطاقة المنتج الكاملة جاهزة للنشر.'
              : 'Upload an image or run a one-line prompt to preview and edit the structured product before publishing.'}
          </p>
        </div>
      );
    }

    return (
      <div className="bg-white border border-[#00838B] rounded-2xl overflow-hidden shadow-lg">
        <div className="px-6 py-3.5 bg-[#18181B] text-[#FAF9F5] flex items-center justify-between">
          <span className="text-xs font-semibold text-[#00838B]">
            {isAr
              ? 'معاينة جاهزة للنشر في الكتالوج'
              : 'Ready to Publish to Catalog'}
          </span>
          <span className="text-xs font-mono-tabular">
            {draftProduct.brand} · {draftProduct.modelCode}
          </span>
        </div>

        <div className="h-52 w-full border-b border-[#E6E1D6]">
          <ProductIllustration
            type={draftProduct.illustrationType}
            brand={draftProduct.brand}
            modelCode={draftProduct.modelCode}
            customImageUrl={uploadedPreviewUrl || draftProduct.customImageUrl}
          />
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#78716C] mb-1">
                {isAr ? 'العلامة التجارية' : 'Brand'}
              </label>
              <select
                value={draftProduct.brand}
                onChange={(e) =>
                  setDraftProduct({
                    ...draftProduct,
                    brand: e.target.value as BrandId,
                  })
                }
                className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-bold text-[#18181B]"
              >
                <option value="FALCONS">FALCONS Tools</option>
                <option value="OKHR">OKHR Tools</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#78716C] mb-1">
                {isAr ? 'رمز الموديل' : 'Model Code'}
              </label>
              <input
                type="text"
                value={draftProduct.modelCode}
                onChange={(e) =>
                  setDraftProduct({
                    ...draftProduct,
                    modelCode: e.target.value.toUpperCase(),
                  })
                }
                className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-mono-tabular font-bold text-[#18181B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-[#78716C] mb-1">
              {isAr ? 'الاسم الرسمي للمنتج (عربي)' : 'Arabic Product Title'}
            </label>
            <input
              type="text"
              value={draftProduct.nameAr}
              onChange={(e) =>
                setDraftProduct({ ...draftProduct, nameAr: e.target.value })
              }
              className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-semibold text-[#18181B]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#78716C] mb-1">
                {isAr ? 'القسم' : 'Category'}
              </label>
              <select
                value={draftProduct.categoryId}
                onChange={(e) =>
                  setDraftProduct({
                    ...draftProduct,
                    categoryId: e.target.value as CategoryId,
                  })
                }
                className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs text-[#18181B]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isAr ? c.nameAr : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#78716C] mb-1">
                {isAr ? 'سعر التجزئة ($ USD)' : 'Retail Price ($ USD)'}
              </label>
              <input
                type="number"
                value={draftProduct.retailPrice}
                onChange={(e) =>
                  setDraftProduct({
                    ...draftProduct,
                    retailPrice: Number(e.target.value) || 50,
                  })
                }
                className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-1.5 text-xs font-mono-tabular font-bold text-[#18181B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-[#78716C] mb-1">
              {isAr ? 'الوصف التسويقي المستخرج' : 'Extracted Marketing Copy'}
            </label>
            <textarea
              rows={2}
              value={draftProduct.descriptionAr}
              onChange={(e) =>
                setDraftProduct({
                  ...draftProduct,
                  descriptionAr: e.target.value,
                })
              }
              className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg p-2.5 text-xs text-[#57534E]"
            />
          </div>

          <button
            type="button"
            onClick={handlePublishDraft}
            className="w-full py-3 px-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] font-bold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>
              {isAr
                ? 'نشر المنتج في الكتالوج الآن'
                : 'Publish Product to Catalog Now'}
            </span>
          </button>
        </div>
      </div>
    );
  }
};
