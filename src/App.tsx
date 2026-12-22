import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Globe,
  MapPin,
  Megaphone,
  Moon,
  PackageSearch,
  Scale,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Tag,
  Wrench,
} from 'lucide-react';
import {
  BranchInfo,
  BrandConfig,
  BrandId,
  BundleOffer,
  CartItem,
  CatalogDocument,
  CategoryId,
  ContactInquiry,
  Language,
  MarketingPost,
  OrderMode,
  PageId,
  Product,
  PromoBannerSlide,
  SiteConfig,
  TrackedOrder,
} from './types/catalog';
import {
  BRANCHES as INITIAL_BRANCHES,
  CATEGORIES,
  INITIAL_BRAND_CONFIGS,
  INITIAL_BUNDLES,
  INITIAL_CATALOG_DOCUMENTS,
  INITIAL_MARKETING_POSTS,
  INITIAL_PRODUCTS,
  INITIAL_PROMO_BANNERS,
  INITIAL_SITE_CONFIG,
  INITIAL_TRACKED_ORDERS,
} from './data/initialCatalog';
import {
  calculateCartTotals,
  filterProducts,
} from './utils/catalogLogic';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CompareDrawer } from './components/CompareDrawer';
import { CartDrawer } from './components/CartDrawer';
import type { AdminTab } from './components/SmartAdminDashboard';
import { ProductIllustration } from './components/ProductIllustration';
import {
  AboutPageView,
  BranchesPageView,
  ContactPageView,
  OffersPageView,
} from './components/StorePages';
import { ProductTrackingPage } from './components/ProductTrackingPage';
import { HeroEngineeringDesign } from './components/HeroEngineeringDesign';
import { InteractiveBranchesMap } from './components/InteractiveBranchesMap';
import { InteractiveScrollShowcase } from './components/InteractiveScrollShowcase';
import { ScrollInteractiveHud } from './components/ScrollInteractiveHud';
import { FalconEmblem } from './components/FalconEmblem';
import { BrandStatsStrip, BrandTicker } from './components/BrandMotionStrips';

// Admin-only code (dashboard, charts, Drive picker) is split out so the public
// storefront does not download recharts and the 3,000-line dashboard.
const SmartAdminDashboard = React.lazy(() =>
  import('./components/SmartAdminDashboard').then((m) => ({
    default: m.SmartAdminDashboard,
  }))
);
const GoogleDrivePickerModal = React.lazy(() =>
  import('./components/GoogleDrivePickerModal').then((m) => ({
    default: m.GoogleDrivePickerModal,
  }))
);

const STORAGE_KEY_PRODUCTS = 'dussur_luxury_catalog_v4';
const STORAGE_KEY_CART = 'dussur_luxury_cart_v3';
const STORAGE_KEY_BRANCHES = 'dussur_luxury_branches_v3';
const STORAGE_KEY_BRANDS = 'dussur_luxury_brands_v3';
const STORAGE_KEY_BUNDLES = 'dussur_luxury_bundles_v3';
const STORAGE_KEY_CATALOG_DOCS = 'dussur_luxury_catalog_docs_v4';
const STORAGE_KEY_PROMO_BANNERS = 'dussur_luxury_promo_banners_v3';
const STORAGE_KEY_MARKETING_POSTS = 'dussur_luxury_marketing_posts_v4';
const STORAGE_KEY_TRACKED_ORDERS = 'dussur_luxury_tracked_orders_v3';
const STORAGE_KEY_SITE = 'dussur_luxury_site_v3';
const STORAGE_KEY_INQUIRIES = 'dussur_luxury_inquiries_v3';
const STORAGE_KEY_THEME = 'dussur_luxury_theme_v1';

function AdminLoadingFallback({ isAr }: { isAr: boolean }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#57534E]">
      <span className="flex items-center gap-3">
        <span className="w-2.5 h-2.5 rounded-full bg-[#00838B] animate-pulse" />
        {isAr ? 'جارِ تحميل لوحة الإدارة…' : 'Loading admin portal…'}
      </span>
    </div>
  );
}

function checkStandaloneAdminUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const search = window.location.search;
  const hash = window.location.hash;
  const normalizedPath = window.location.pathname.replace(/\/+$/, '');
  return (
    search.includes('portal=admin') ||
    search.includes('admin=1') ||
    hash === '#admin' ||
    normalizedPath === '/admin' ||
    normalizedPath.endsWith('/admin')
  );
}

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const isAr = lang === 'ar';

  // Luxury Light / Dark Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // ignore
    }
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Smooth Scroll Progress Indicator
  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    restDelta: 0.001,
  });

  // Standalone Admin Portal state (completely separated from public storefront)
  const [isAdminPortal, setIsAdminPortal] = useState<boolean>(() =>
    checkStandaloneAdminUrl()
  );

  // Active public storefront page: 'home' | 'products' | 'offers' | 'tracking' | 'about' | 'branches' | 'contact'
  const [activePage, setActivePage] = useState<PageId>(() =>
    checkStandaloneAdminUrl() ? 'admin' : 'home'
  );
  const [activeTrackingCode, setActiveTrackingCode] = useState<string>('');

  // Listen for URL hash/popstate changes or secret keyboard shortcut (Ctrl+Shift+A) for Admin Portal
  useEffect(() => {
    const syncFromUrl = () => {
      const adminUrl = checkStandaloneAdminUrl();
      setIsAdminPortal(adminUrl);
      if (adminUrl) {
        setActivePage('admin');
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setIsAdminPortal((prev) => {
          const next = !prev;
          setActivePage(next ? 'admin' : 'home');
          return next;
        });
      }
    };
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Products state with localStorage persistence
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PRODUCTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_PRODUCTS;
  });

  // Branches state
  const [branches, setBranches] = useState<BranchInfo[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BRANCHES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_BRANCHES;
  });

  // Brand configurations (Falcons Tools & OKHR Tools)
  const [brandConfigs, setBrandConfigs] = useState<BrandConfig[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BRANDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_BRAND_CONFIGS;
  });

  // Contractor combo bundles
  const [bundles, setBundles] = useState<BundleOffer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BUNDLES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_BUNDLES;
  });

  // Official user-managed catalogs (replaces price lists)
  const [catalogDocs, setCatalogDocs] = useState<CatalogDocument[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CATALOG_DOCS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_CATALOG_DOCUMENTS;
  });

  // Home page promotional banner slides
  const [promoBanners, setPromoBanners] = useState<PromoBannerSlide[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROMO_BANNERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_PROMO_BANNERS;
  });

  // Home page bottom marketing posts
  const [marketingPosts, setMarketingPosts] = useState<MarketingPost[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MARKETING_POSTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_MARKETING_POSTS;
  });

  // Tracked Orders & Shipments
  const [trackedOrders, setTrackedOrders] = useState<TrackedOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TRACKED_ORDERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_TRACKED_ORDERS;
  });

  const [activePromoIndex, setActivePromoIndex] = useState(0);
  const [adminInitialTab] = useState<AdminTab>('analytics');

  // Site configuration (Hero, About, Top Banner, Admin PIN)
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SITE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...INITIAL_SITE_CONFIG, ...parsed };
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_SITE_CONFIG;
  });

  // Customer & B2B Inquiries Inbox
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_INQUIRIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [
      {
        id: 'inq-sample-1',
        fullName: 'م. سامر الحسن',
        companyName: 'شركة العمران للمقاولات الهندسية',
        phone: '+963 944 000 111',
        branchId: 'aleppo',
        inquiryType: 'wholesale',
        message:
          'نرغب بالحصول على عرض سعر جملة لـ 15 طقم Falcons 21V Brushless مع 10 صناديق عدة OKHR 108 قطع لمشروع إنشائي في حلب.',
        createdAt: '2026-03-20',
        status: 'new',
      },
    ];
  });

  // Cart state
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CART);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Persist states
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BRANCHES, JSON.stringify(branches));
    } catch {
      // ignore
    }
  }, [branches]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BRANDS, JSON.stringify(brandConfigs));
    } catch {
      // ignore
    }
  }, [brandConfigs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BUNDLES, JSON.stringify(bundles));
    } catch {
      // ignore
    }
  }, [bundles]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_CATALOG_DOCS,
        JSON.stringify(catalogDocs)
      );
    } catch {
      // ignore
    }
  }, [catalogDocs]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_PROMO_BANNERS,
        JSON.stringify(promoBanners)
      );
    } catch {
      // ignore
    }
  }, [promoBanners]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_MARKETING_POSTS,
        JSON.stringify(marketingPosts)
      );
    } catch {
      // ignore
    }
  }, [marketingPosts]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_TRACKED_ORDERS,
        JSON.stringify(trackedOrders)
      );
    } catch {
      // ignore
    }
  }, [trackedOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SITE, JSON.stringify(siteConfig));
    } catch {
      // ignore
    }
  }, [siteConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(inquiries));
    } catch {
      // ignore
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  // Sync HTML dir and lang attributes
  useEffect(() => {
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.documentElement.lang = isAr ? 'ar' : 'en';
  }, [isAr]);

  // Filtering & Mode States
  const [selectedBrand, setSelectedBrand] = useState<'ALL' | BrandId>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CategoryId>(
    'ALL'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [sortBy, setSortBy] = useState<
    'featured' | 'price-asc' | 'price-desc' | 'discount'
  >('featured');
  const [visibleLimit, setVisibleLimit] = useState<number>(24);
  const [orderMode, setOrderMode] = useState<OrderMode>('retail');
  const [selectedBranch, setSelectedBranch] = useState<BranchInfo>(
    branches[0] || INITIAL_BRANCHES[0]
  );

  // Keep selectedBranch synced if branches list updates
  useEffect(() => {
    const updated = branches.find((b) => b.id === selectedBranch.id);
    if (updated) {
      setSelectedBranch(updated);
    } else if (branches.length > 0) {
      setSelectedBranch(branches[0]);
    }
  }, [branches, selectedBranch.id]);

  // Modals & Drawers
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [comparedIds, setComparedIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Google Drive Modal state (used in standalone Admin Portal)
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [driveTargetProductId, setDriveTargetProductId] = useState<
    string | null
  >(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const navigateToPage = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filtered products
  const filteredProducts = useMemo(
    () =>
      filterProducts(products, {
        brand: selectedBrand,
        categoryId: selectedCategory,
        searchQuery,
        onlyInStock,
        onlyOffers,
        sortBy,
      }),
    [
      products,
      selectedBrand,
      selectedCategory,
      searchQuery,
      onlyInStock,
      onlyOffers,
      sortBy,
    ]
  );

  // Offer products
  const offerProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.isOffer || (p.originalPrice && p.originalPrice > p.retailPrice)
      ),
    [products]
  );

  // Cart totals
  const cartTotals = useMemo(
    () => calculateCartTotals(cartItems, products, orderMode),
    [cartItems, products, orderMode]
  );

  // Compared products list
  const comparedProducts = useMemo(
    () =>
      comparedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [comparedIds, products]
  );

  // Handlers
  const handleAddToCart = (product: Product, qtyToAdd: number) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + qtyToAdd }
            : item
        );
      }
      return [...prev, { productId: product.id, quantity: qtyToAdd }];
    });

    triggerToast(
      isAr
        ? `تمت إضافة "${product.nameAr}" (${qtyToAdd}) إلى حافظة الطلب`
        : `Added "${product.nameEn}" (${qtyToAdd}) to bag`
    );
  };

  const handleUpdateCartQty = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      setCartItems((prev) => prev.filter((i) => i.productId !== productId));
    } else {
      setCartItems((prev) =>
        prev.map((i) =>
          i.productId === productId ? { ...i, quantity: newQty } : i
        )
      );
    }
  };

  const handleDirectWhatsApp = (
    product: Product,
    qty = orderMode === 'wholesale' ? product.wholesaleMinQty : 1,
    branch = selectedBranch
  ) => {
    setCartItems((prev) => {
      const exists = prev.find((i) => i.productId === product.id);
      if (exists) return prev;
      return [...prev, { productId: product.id, quantity: qty }];
    });
    setSelectedBranch(branch);
    setDetailProduct(null);
    setIsCartOpen(true);
  };

  const handleOrderBundleWhatsApp = (bundle: BundleOffer) => {
    const includedProds = bundle.includedModels
      .map((code) => products.find((p) => p.modelCode === code))
      .filter((p): p is Product => Boolean(p));

    if (includedProds.length > 0) {
      setCartItems((prev) => {
        const next = [...prev];
        for (const prod of includedProds) {
          const idx = next.findIndex((i) => i.productId === prod.id);
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          } else {
            next.push({ productId: prod.id, quantity: 1 });
          }
        }
        return next;
      });
    }
    triggerToast(
      isAr
        ? `تمت إضافة حزمة "${bundle.titleAr}" إلى حافظة الطلب`
        : `Added bundle "${bundle.titleEn}" to order bag`
    );
    setIsCartOpen(true);
  };

  const handleToggleCompare = (product: Product) => {
    setComparedIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 4) {
        triggerToast(
          isAr
            ? 'يمكنك مقارنة حتى 4 معدات في نفس الوقت'
            : 'You can compare up to 4 tools side-by-side'
        );
        return prev;
      }
      return [...prev, product.id];
    });
  };

  const handleCreateTrackedOrder = (newOrder: TrackedOrder) => {
    setTrackedOrders((prev) => [newOrder, ...prev]);
    setActiveTrackingCode(newOrder.trackingCode);
    triggerToast(
      isAr
        ? `تم توثيق الطلب وإصدار رمز التتبع ${newOrder.trackingCode}`
        : `Order logged with tracking code ${newOrder.trackingCode}`
    );
  };

  const handleAddProductFromAdmin = (newProd: Product) => {
    setProducts((prev) => [newProd, ...prev]);
    triggerToast(
      isAr
        ? `تمت إضافة المنتج "${newProd.nameAr}" إلى الكتالوج`
        : `Added "${newProd.nameEn}" to catalog`
    );
  };

  const handleUpdateProductFromAdmin = (updatedProd: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProd.id ? updatedProd : p))
    );
  };

  const handleDeleteProductFromAdmin = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleAssignDriveImageToProduct = (
    productId: string,
    imageUrl: string,
    driveFileId?: string
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              customImageUrl: imageUrl,
              driveFileId: driveFileId || p.driveFileId,
            }
          : p
      )
    );
    const target = products.find((p) => p.id === productId);
    triggerToast(
      isAr
        ? `تم ربط صورة Google Drive بالمنتج "${target?.nameAr || ''}" بنجاح`
        : `Linked Google Drive photo to "${target?.nameEn || 'product'}"`
    );
  };

  const handleCreateProductWithDriveImage = (
    imageUrl: string,
    fileName: string,
    driveFileId?: string
  ) => {
    const cleanName = fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    const codeMatch = cleanName.match(/[A-Z]{2,4}-?[0-9]{2,4}[A-Z]?/i);
    const modelCode = codeMatch
      ? codeMatch[0].toUpperCase()
      : `DSR-${Math.floor(100 + Math.random() * 900)}`;
    const isOkhr = cleanName.toUpperCase().includes('OKHR');
    const brand: BrandId = isOkhr ? 'OKHR' : 'FALCONS';

    const newProduct: Product = {
      id: `drive-${Date.now()}`,
      brand,
      modelCode,
      nameAr: `${brand === 'FALCONS' ? 'معدة فالكونز احترافية' : 'معدة أوكهر صناعية'} (${cleanName})`,
      nameEn: `${brand} Professional Hardware (${cleanName})`,
      categoryId: 'cordless-power',
      retailPrice: 75,
      originalPrice: 89,
      isOffer: true,
      offerBadgeAr: 'وصل حديثاً من Drive',
      offerBadgeEn: 'New Drive Arrival',
      wholesaleMinQty: 5,
      inStock: true,
      warrantyMonths: 12,
      descriptionAr: `تمت إضافة هذا المنتج مباشرة من مكتبة صور Google Drive الرسمية لشركة دُسُر التجارية (${fileName}). يمكنك تعديل السعر والمواصفات من لوحة التحكم.`,
      descriptionEn: `Imported directly from Dussur Store's official Google Drive photo library (${fileName}). Editable via the Admin Control Panel.`,
      quickSpecs: ['21V Pro', 'Heavy Duty', 'Copper Motor'],
      specs: [
        {
          labelAr: 'المصدر الرقمي',
          labelEn: 'Digital Source',
          value: 'Google Drive Official Asset',
        },
        {
          labelAr: 'الكفالة',
          labelEn: 'Warranty',
          value: isAr ? '12 شهراً' : '12 Months',
        },
      ],
      boxContentsAr: ['المعدة الأصلية المعتمدة', 'كتيب التشغيل وشهادة الضمان'],
      boxContentsEn: ['Official Hardware Unit', 'User Manual & Warranty Card'],
      illustrationType: 'angle-grinder',
      customImageUrl: imageUrl,
      driveFileId,
    };

    setProducts((prev) => [newProduct, ...prev]);
    triggerToast(
      isAr
        ? `تم إنشاء منتج جديد من صورة Google Drive (${modelCode})`
        : `Created new product from Google Drive photo (${modelCode})`
    );
  };

  const handleSubmitInquiry = (
    newInq: Omit<ContactInquiry, 'id' | 'createdAt' | 'status'>
  ) => {
    const entry: ContactInquiry = {
      ...newInq,
      id: `inq-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'new',
    };
    setInquiries((prev) => [entry, ...prev]);
    triggerToast(
      isAr
        ? 'تم إرسال رسالتك إلى فريق المبيعات وحفظها في صندوق الوارد'
        : 'Your inquiry has been sent and logged in the sales inbox'
    );
  };

  const handleResetAllData = () => {
    setProducts(INITIAL_PRODUCTS);
    setBranches(INITIAL_BRANCHES);
    setBrandConfigs(INITIAL_BRAND_CONFIGS);
    setBundles(INITIAL_BUNDLES);
    setCatalogDocs(INITIAL_CATALOG_DOCUMENTS);
    setPromoBanners(INITIAL_PROMO_BANNERS);
    setMarketingPosts(INITIAL_MARKETING_POSTS);
    setTrackedOrders(INITIAL_TRACKED_ORDERS);
    setSiteConfig(INITIAL_SITE_CONFIG);
    localStorage.removeItem(STORAGE_KEY_PRODUCTS);
    localStorage.removeItem(STORAGE_KEY_BRANCHES);
    localStorage.removeItem(STORAGE_KEY_BRANDS);
    localStorage.removeItem(STORAGE_KEY_BUNDLES);
    localStorage.removeItem(STORAGE_KEY_CATALOG_DOCS);
    localStorage.removeItem(STORAGE_KEY_PROMO_BANNERS);
    localStorage.removeItem(STORAGE_KEY_MARKETING_POSTS);
    localStorage.removeItem(STORAGE_KEY_TRACKED_ORDERS);
    localStorage.removeItem(STORAGE_KEY_SITE);
    triggerToast(
      isAr
        ? 'تمت استعادة البيانات الافتراضية للموقع بنجاح'
        : 'Restored default factory catalog and site settings'
    );
  };

  const flagshipProduct = products[0] || INITIAL_PRODUCTS[0];

  // Dedicated Public Storefront Navigation Items (Strictly separated — NO Admin button)
  const navItems: { id: PageId; labelAr: string; labelEn: string }[] = [
    { id: 'home', labelAr: 'الرئيسية', labelEn: 'Home' },
    { id: 'products', labelAr: 'المنتجات', labelEn: 'Products' },
    { id: 'offers', labelAr: 'أفضل العروض', labelEn: 'Best Offers' },
    { id: 'tracking', labelAr: 'تتبع المنتجات', labelEn: 'Track Order' },
    { id: 'about', labelAr: 'من نحن', labelEn: 'About Us' },
    { id: 'branches', labelAr: 'الفروع', labelEn: 'Branches' },
    { id: 'contact', labelAr: 'اتصل بنا', labelEn: 'Contact Us' },
  ];

  // Dedicated Catalog Workspace rendered ONLY on the Products page (NOT mixed on Home)
  const renderCatalogWorkspace = () => (
    <section
      id="catalog"
      className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 py-16"
      aria-label={isAr ? 'الكتالوج الهندسي' : 'Engineering Catalog'}
    >
      {/* Section Heading & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
        <div>
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold mb-2">
            {isAr
              ? 'الكتالوج الهندسي المعتمد · FALCONS & OKHR'
              : 'CERTIFIED HARDWARE CATALOG · FALCONS & OKHR'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B]">
            {isAr
              ? 'جميع منتجات ومعدات متجر دُسُر'
              : 'Complete Dussur Engineering Catalog'}
          </h2>
        </div>

        {/* Search, Sort & Brand Segmented Filter */}
        <div className="flex flex-wrap items-center gap-3.5">
          {/* Search Input */}
          <div className="relative min-w-[240px] sm:min-w-[280px]">
            <Search className="w-4 h-4 text-[#78716C] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث بالاسم أو الموديل (مثال: MIG-271)...'
                  : 'Search name or model (e.g. MIG-271)...'
              }
              aria-label={isAr ? 'البحث في الكتالوج' : 'Search catalog'}
              className="w-full bg-white border border-[#D6CEBF] rounded-xl ps-10 pe-4 py-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
            />
          </div>

          {/* Sort Select */}
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | 'featured'
                  | 'price-asc'
                  | 'price-desc'
                  | 'discount'
              )
            }
            aria-label={isAr ? 'ترتيب المنتجات' : 'Sort products'}
            className="bg-white border border-[#D6CEBF] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#18181B] focus:outline-none focus:border-[#00838B]"
          >
            <option value="featured">
              {isAr ? 'الترتيب: المختارة أولاً' : 'Sort: Featured'}
            </option>
            <option value="discount">
              {isAr ? 'الترتيب: الأقوى خصماً' : 'Sort: Biggest Discount'}
            </option>
            <option value="price-asc">
              {isAr ? 'السعر: من الأقل للأعلى' : 'Price: Low to High'}
            </option>
            <option value="price-desc">
              {isAr ? 'السعر: من الأعلى للأقل' : 'Price: High to Low'}
            </option>
          </select>

          {/* Interactive Brand Filter */}
          <div
            className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-xl"
            role="group"
            aria-label={isAr ? 'تصفية حسب العلامة' : 'Filter by brand'}
          >
            <button
              type="button"
              onClick={() => setSelectedBrand('ALL')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedBrand === 'ALL'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              {isAr ? 'الكل' : 'All'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedBrand('FALCONS')}
              className={`px-3.5 py-1.5 text-xs font-mono-tabular font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedBrand === 'FALCONS'
                  ? 'bg-[#18181B] text-[#FAF9F5] shadow-xs'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              FALCONS
            </button>
            <button
              type="button"
              onClick={() => setSelectedBrand('OKHR')}
              className={`px-3.5 py-1.5 text-xs font-mono-tabular font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedBrand === 'OKHR'
                  ? 'bg-[#18181B] text-[#FAF9F5] shadow-xs'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              OKHR
            </button>
          </div>
        </div>
      </div>

      {/* 6 Categories Filter Bar */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-4 mb-8 border-b border-[#E6E1D6]">
        <button
          type="button"
          onClick={() => setSelectedCategory('ALL')}
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            selectedCategory === 'ALL'
              ? 'bg-[#18181B] text-[#FAF9F5]'
              : 'bg-white text-[#57534E] border border-[#E6E1D6] hover:border-[#00838B] hover:text-[#18181B]'
          }`}
        >
          {isAr
            ? `جميع الأقسام (${products.length})`
            : `All Categories (${products.length})`}
        </button>

        {CATEGORIES.map((cat) => {
          const catCount = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-[#00838B] text-white'
                  : 'bg-white text-[#57534E] border border-[#E6E1D6] hover:border-[#00838B] hover:text-[#18181B]'
              }`}
            >
              {isAr
                ? `${cat.nameAr} (${catCount})`
                : `${cat.nameEn} (${catCount})`}
            </button>
          );
        })}
      </div>

      {/* Official User-Managed Engineering Catalogs Bar */}
      {catalogDocs.filter((doc) => doc.active).length > 0 && (
        <div className="bg-white border border-[#E6E1D6] rounded-2xl p-5 sm:p-6 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <BookOpen className="w-5 h-5 text-[#00838B] shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <span className="text-xs font-bold text-[#18181B] block">
                {isAr
                  ? 'الكتالوجات الهندسية المعتمدة · FALCONS & OKHR OFFICIAL CATALOGS'
                  : 'Official Engineering Catalogs · FALCONS & OKHR'}
              </span>
              <span className="text-[11px] text-[#78716C]">
                {isAr
                  ? 'استعرض وحمّل الكتالوجات الهندسية المعتمدة لمعدات Falcons Tools و OKHR Tools'
                  : 'Browse and download official engineering catalogs for Falcons Tools & OKHR Tools'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {catalogDocs
              .filter((doc) => doc.active)
              .map((doc) => (
                <a
                  key={doc.id}
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#D6CEBF] hover:border-[#00838B] text-xs font-semibold text-[#18181B] flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#00838B]" />
                  <span>{isAr ? doc.titleAr : doc.titleEn}</span>
                  {doc.pagesCount && (
                    <span className="text-[10px] font-mono-tabular text-[#00838B]">
                      ({doc.pagesCount})
                    </span>
                  )}
                </a>
              ))}
          </div>
        </div>
      )}

      {/* Active Filters Summary & Compare Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 text-xs text-[#57534E]">
        <div className="flex flex-wrap items-center gap-5">
          <span className="font-mono-tabular font-semibold text-[#18181B]">
            {isAr
              ? `عرض ${filteredProducts.length} من أصل ${products.length} معدة احترافية`
              : `Showing ${filteredProducts.length} of ${products.length} professional tools`}
          </span>

          <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="rounded border-[#D6CEBF] text-[#18181B] focus:ring-[#00838B]"
            />
            <span>
              {isAr ? 'المتوفر فقط للتسليم الفوري' : 'In-stock only'}
            </span>
          </label>

          <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-semibold text-[#00838B]">
            <input
              type="checkbox"
              checked={onlyOffers}
              onChange={(e) => setOnlyOffers(e.target.checked)}
              className="rounded border-[#D6CEBF] text-[#00838B] focus:ring-[#00838B]"
            />
            <span>{isAr ? 'العروض الخاصة فقط' : 'Special Offers Only'}</span>
          </label>
        </div>

        <div className="flex items-center gap-2.5">
          {comparedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#18181B] text-[#FAF9F5] font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Scale className="w-3.5 h-3.5 text-[#00838B]" />
              <span>
                {isAr
                  ? `مقارنة المختارة (${comparedIds.length})`
                  : `Compare (${comparedIds.length})`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 3-Column Product Grid with Generous Luxury Gaps */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E6E1D6] rounded-2xl p-14 text-center">
          <Wrench className="w-8 h-8 text-[#00838B] mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#18181B] mb-1">
            {isAr
              ? 'لا توجد معدات مطابقة لخيارات التصفية الحالية'
              : 'No tools match your current filter criteria'}
          </h3>
          <p className="text-xs text-[#78716C] mb-5">
            {isAr
              ? 'جرب البحث برمز موديل آخر أو إعادة ضبط الفلاتر لعرض جميع منتجات دُسُر.'
              : 'Try clearing your search query or resetting brand/category filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedBrand('ALL');
              setSelectedCategory('ALL');
              setSearchQuery('');
              setOnlyInStock(false);
              setOnlyOffers(false);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#00838B] text-white text-xs font-bold"
          >
            {isAr ? 'إعادة ضبط الفلاتر' : 'Reset All Filters'}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredProducts.slice(0, visibleLimit).map((product) => {
              const cat = CATEGORIES.find((c) => c.id === product.categoryId);
              const cartItem = cartItems.find((i) => i.productId === product.id);
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={cat}
                  lang={lang}
                  orderMode={orderMode}
                  isCompared={comparedIds.includes(product.id)}
                  inCartQty={cartItem?.quantity || 0}
                  onAddToCart={handleAddToCart}
                  onDirectWhatsApp={(p) => handleDirectWhatsApp(p)}
                  onToggleCompare={handleToggleCompare}
                  onOpenDetail={setDetailProduct}
                />
              );
            })}
          </div>

          {filteredProducts.length > visibleLimit && (
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 36)}
                className="px-7 py-3.5 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold transition-colors"
              >
                {isAr
                  ? `عرض 36 معدة إضافية (المتبقي ${filteredProducts.length - visibleLimit})`
                  : `Show 36 More Tools (${filteredProducts.length - visibleLimit} remaining)`}
              </button>
              <button
                type="button"
                onClick={() => setVisibleLimit(filteredProducts.length)}
                className="px-7 py-3.5 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold transition-colors"
              >
                {isAr
                  ? `عرض كافة المنتجات الـ ${filteredProducts.length} دفعة واحدة`
                  : `Show All ${filteredProducts.length} Products`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );

  // ============================================================================
  // STANDALONE ADMIN CONTROL PORTAL (Completely Separated from Public Storefront)
  // Accessible via /?portal=admin, /?admin=1, #admin, or Ctrl+Shift+A
  // ============================================================================
  if (isAdminPortal || activePage === 'admin') {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#18181B]">
        <header className="sticky top-0 z-30 bg-[#18181B] text-[#FAF9F5] border-b border-[#00838B]/40 px-6 sm:px-12 py-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-lg bg-[#00838B] text-white text-xs font-mono-tabular font-bold">
                DUSSUR EXECUTIVE PORTAL
              </span>
              <span className="text-sm font-bold text-[#FAF9F5]">
                {isAr
                  ? 'منصة الإدارة والتحكم المستقلة — شركة دُسُر التجارية'
                  : 'Standalone Executive Admin Portal — Dussur Trading Co.'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-[#FAF9F5] flex items-center gap-1.5 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-[#00838B]" />
                <span>{isAr ? 'English' : 'العربية'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAdminPortal(false);
                  setActivePage('home');
                  if (window.location.hash === '#admin') {
                    window.history.replaceState(
                      null,
                      '',
                      window.location.pathname
                    );
                  }
                }}
                className="px-4 py-1.5 rounded-lg bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold transition-colors"
              >
                {isAr ? 'معاينة واجهة المتجر العام ←' : 'Preview Public Storefront →'}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <React.Suspense fallback={<AdminLoadingFallback isAr={isAr} />}>
          <SmartAdminDashboard
            products={products}
            categories={CATEGORIES}
            branches={branches}
            brandConfigs={brandConfigs}
            bundles={bundles}
            catalogDocs={catalogDocs}
            promoBanners={promoBanners}
            marketingPosts={marketingPosts}
            trackedOrders={trackedOrders}
            siteConfig={siteConfig}
            inquiries={inquiries}
            lang={lang}
            initialTab={adminInitialTab}
            onAddProduct={handleAddProductFromAdmin}
            onUpdateProduct={handleUpdateProductFromAdmin}
            onDeleteProduct={handleDeleteProductFromAdmin}
            onBulkReplaceProducts={setProducts}
            onUpdateBranches={setBranches}
            onUpdateBrandConfigs={setBrandConfigs}
            onUpdateBundles={setBundles}
            onUpdateCatalogDocs={setCatalogDocs}
            onUpdatePromoBanners={setPromoBanners}
            onUpdateMarketingPosts={setMarketingPosts}
            onUpdateTrackedOrders={setTrackedOrders}
            onUpdateSiteConfig={setSiteConfig}
            onUpdateInquiries={setInquiries}
            onOpenDriveModal={(targetProdId) => {
              setDriveTargetProductId(targetProdId || null);
              setIsDriveModalOpen(true);
            }}
            onResetAllData={handleResetAllData}
            onBackToStore={() => {
              setIsAdminPortal(false);
              setActivePage('home');
            }}
          />
          </React.Suspense>
        </main>

        {isDriveModalOpen && (
          <React.Suspense fallback={null}>
            <GoogleDrivePickerModal
              isOpen={isDriveModalOpen}
              lang={lang}
              products={products}
              targetProductId={driveTargetProductId}
              onAssignImageToProduct={handleAssignDriveImageToProduct}
              onCreateProductWithDriveImage={handleCreateProductWithDriveImage}
              onClose={() => setIsDriveModalOpen(false)}
            />
          </React.Suspense>
        )}
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#FAF9F5] text-[#18181B] transition-colors duration-300 ${
        theme === 'dark' ? 'dark-luxury' : ''
      }`}
    >
      {/* Top Fixed Matte-Gold Scroll Progress Indicator */}
      <motion.div
        data-testid="scroll-progress-bar"
        style={{ scaleX: smoothScrollProgress }}
        className="fixed top-0 inset-x-0 h-1 bg-gradient-to-r from-[#00575D] via-[#00838B] to-[#22B2BC] origin-left z-50 pointer-events-none"
      />

      {/* Interactive Floating Mouse Scroll & Section Navigator HUD */}
      <ScrollInteractiveHud lang={lang} activePage={activePage} />

      {/* Optional Top Promotional Announcement Bar */}
      {siteConfig.topBannerEnabled && (
        <div className="bg-[#18181B] text-[#FAF9F5] border-b border-[#00838B]/30 px-6 sm:px-12 lg:px-16 py-2.5 text-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#00838B] shrink-0" />
              <span className="font-medium">
                {isAr ? siteConfig.topBannerAr : siteConfig.topBannerEn}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigateToPage('offers')}
              className="text-[#00838B] hover:underline font-semibold whitespace-nowrap shrink-0"
            >
              {isAr ? 'تصفح العروض والحزم ←' : 'Explore Offers & Bundles →'}
            </button>
          </div>
        </div>
      )}

      {/* Strictly Compliant 3-Zone Luxury Top Navigation Header (Zero Admin Buttons) */}
      <header className="sticky top-0 z-30 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E6E1D6] px-6 sm:px-12 lg:px-16 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6">
          {/* Zone 1: Single Text Element Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateToPage('home')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 text-start"
          >
            <FalconEmblem size={34} animated={false} />
            <span>{isAr ? 'متجر دُسُر · DUSSUR' : 'DUSSUR STORE'}</span>
          </button>

          {/* Zone 2: Dedicated Storefront Pages (Strictly Public — No Admin Button) */}
          <nav
            aria-label={isAr ? 'التنقل الرئيسي' : 'Primary Navigation'}
            className="hidden lg:flex items-center gap-7 text-xs sm:text-sm font-medium text-[#57534E]"
          >
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToPage(item.id)}
                  className={`relative transition-colors whitespace-nowrap shrink-0 py-1.5 ${
                    isActive
                      ? 'text-[#18181B] font-bold'
                      : 'hover:text-[#18181B]'
                  }`}
                >
                  <span>{isAr ? item.labelAr : item.labelEn}</span>
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-underline"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#00838B]"
                      transition={{ duration: 0.25 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action Button (Order Bag) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={isAr ? 'فتح سلة المشتريات' : 'Open shopping bag'}
              className="px-4 py-2.5 text-xs font-semibold bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#00838B]" />
              <span>
                {isAr
                  ? `حافظة الطلب (${cartTotals.totalItems})`
                  : `Order Bag (${cartTotals.totalItems})`}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Scrollable Navigation Strip */}
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto pt-3 mt-3 border-t border-[#EFECE6]">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToPage(item.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#18181B] text-[#FAF9F5]'
                    : 'bg-white text-[#57534E] border border-[#E6E1D6]'
                }`}
              >
                {isAr ? item.labelAr : item.labelEn}
              </button>
            );
          })}
        </div>
      </header>

      {/* Sub-Header Utility Bar (Heritage Identity, Retail/Wholesale Toggle, Dark Theme Toggle, Language Switcher — Zero Admin Buttons) */}
      <div className="bg-white border-b border-[#EFECE6] px-6 sm:px-12 lg:px-16 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-[#57534E]">
            <span>
              {isAr
                ? 'شركة دُسُر التجارية · تحت مظلة شركة أبناء وليد عبود'
                : 'Dussur Trading Co. · Under Walid Abboud & Sons'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular font-semibold text-[#00838B]">
              {isAr ? 'تأسست عام 2014' : 'Est. 2014'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Retail / Wholesale Mode Segmented Control */}
            <div
              className="flex items-center gap-1 p-0.5 bg-[#EFECE4] rounded-lg"
              role="group"
              aria-label={isAr ? 'نمط التسعير' : 'Pricing Mode'}
            >
              <button
                type="button"
                onClick={() => setOrderMode('retail')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  orderMode === 'retail'
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                {isAr ? 'أسعار التجزئة' : 'Retail Pricing'}
              </button>
              <button
                type="button"
                data-testid="order-mode-wholesale"
                onClick={() => setOrderMode('wholesale')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  orderMode === 'wholesale'
                    ? 'bg-[#00838B] text-white shadow-xs'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                {isAr
                  ? 'جملة للتجار (-15% / -20%)'
                  : 'B2B Dealer (-15% / -20%)'}
              </button>
            </div>

            {/* Luxury Dark / Light Theme Switcher */}
            <button
              type="button"
              data-testid="theme-toggle"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? isAr
                    ? 'التبديل إلى الثيم النهاري اللؤلؤي'
                    : 'Switch to Pearl Light Theme'
                  : isAr
                    ? 'التبديل إلى الثيم الليلي الفاخر (Dark)'
                    : 'Switch to Obsidian Dark Theme'
              }
              className="px-3 py-1 rounded-lg bg-white border border-[#D6CEBF] hover:border-[#00838B] text-xs font-semibold text-[#18181B] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#00838B]" />
                  <span>{isAr ? 'الثيم اللؤلؤي' : 'Light Mode'}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#00838B]" />
                  <span>{isAr ? 'ثيم Dark الفاخر' : 'Dark Mode'}</span>
                </>
              )}
            </button>

            {/* 1-Click Language Switcher */}
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
              aria-label={
                isAr ? 'Switch to English' : 'التبديل إلى العربية'
              }
              className="px-3 py-1 rounded-lg bg-white border border-[#D6CEBF] hover:border-[#18181B] text-xs font-semibold text-[#18181B] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-[#00838B]" />
              <span>{isAr ? 'English' : 'العربية'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area by Active Page (Strictly Separated with Smooth Animations) */}
      <main id="top" className="flex-1">
        <AnimatePresence mode="wait">
          {activePage === 'products' && (
            <motion.div
              key="page-products"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="py-6"
            >
              {/* Dedicated Products Page Header */}
              <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 pt-8">
                <div className="bg-white border border-[#E6E1D6] rounded-3xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div>
                    <span className="text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold block mb-2">
                      {isAr
                        ? 'صفحة المنتجات الكاملة · FULL HARDWARE CATALOG'
                        : 'COMPLETE ENGINEERING PRODUCT DIRECTORY'}
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B] mb-2">
                      {isAr
                        ? 'الكتالوج الشامل لمعدات Falcons Tools و OKHR Tools'
                        : 'Complete Falcons Tools & OKHR Tools Catalog'}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#57534E] max-w-2xl leading-relaxed">
                      {isAr
                        ? 'تصفح جميع المعدات اللاسلكية والكهربائية وأطقم العدد اليدوية مع إمكانية المقارنة الهندسية والطلب الفوري للتجزئة أو الجملة.'
                        : 'Browse all cordless, electric, and hand tool kits with side-by-side comparison and instant retail/B2B ordering.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigateToPage('tracking')}
                      className="px-5 py-3 rounded-xl bg-[#FAF9F5] border border-[#D6CEBF] hover:border-[#00838B] text-xs font-bold text-[#18181B] flex items-center gap-2 transition-colors"
                    >
                      <PackageSearch className="w-4 h-4 text-[#00838B]" />
                      <span>
                        {isAr
                          ? 'تتبع شحنة أو فحص كفالة'
                          : 'Track Order & Warranty'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToPage('offers')}
                      className="px-5 py-3 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Tag className="w-4 h-4" />
                      <span>
                        {isAr
                          ? `أفضل العروض (${offerProducts.length})`
                          : `Best Offers (${offerProducts.length})`}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {renderCatalogWorkspace()}
            </motion.div>
          )}

          {activePage === 'offers' && (
            <motion.div
              key="page-offers"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <OffersPageView
                products={products}
                bundles={bundles}
                categories={CATEGORIES}
                lang={lang}
                orderMode={orderMode}
                comparedIds={comparedIds}
                cartItems={cartItems}
                selectedBranch={selectedBranch}
                onAddToCart={handleAddToCart}
                onDirectWhatsApp={(p) => handleDirectWhatsApp(p)}
                onToggleCompare={handleToggleCompare}
                onOpenDetail={setDetailProduct}
                onOrderBundleWhatsApp={handleOrderBundleWhatsApp}
              />
            </motion.div>
          )}

          {activePage === 'tracking' && (
            <motion.div
              key="page-tracking"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <ProductTrackingPage
                trackedOrders={trackedOrders}
                products={products}
                branches={branches}
                lang={lang}
                initialTrackingCode={activeTrackingCode}
                onOpenProductDetail={setDetailProduct}
              />
            </motion.div>
          )}

          {activePage === 'about' && (
            <motion.div
              key="page-about"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <AboutPageView
                siteConfig={siteConfig}
                brandConfigs={brandConfigs}
                lang={lang}
                onExploreBrandCatalog={(brandId) => {
                  setSelectedBrand(brandId);
                  navigateToPage('products');
                }}
              />
            </motion.div>
          )}

          {activePage === 'branches' && (
            <motion.div
              key="page-branches"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <BranchesPageView
                branches={branches}
                selectedBranch={selectedBranch}
                siteConfig={siteConfig}
                lang={lang}
                onSelectBranch={(b) => {
                  setSelectedBranch(b);
                  triggerToast(
                    isAr
                      ? `تم اعتماد "${b.cityAr}" كفرع التجهيز والاستلام`
                      : `Selected "${b.cityEn}" as active fulfillment branch`
                  );
                }}
              />
            </motion.div>
          )}

          {activePage === 'contact' && (
            <motion.div
              key="page-contact"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <ContactPageView
                branches={branches}
                siteConfig={siteConfig}
                lang={lang}
                onSubmitInquiry={handleSubmitInquiry}
              />
            </motion.div>
          )}

          {activePage === 'home' && (
            <motion.div
              key="page-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {/* SECTION 0: Luxury Promotional Banner Strip (شريط إعلاني ترويجي في الصفحة الرئيسية) */}
              {promoBanners.filter((b) => b.active).length > 0 && (() => {
                const activeSlides = promoBanners.filter((b) => b.active);
                const safeIdx = activePromoIndex % activeSlides.length;
                const currentSlide = activeSlides[safeIdx];
                return (
                  <section
                    aria-label={
                      isAr ? 'الشريط الإعلاني الترويجي' : 'Promotional Banner'
                    }
                    className="bg-white border-b border-[#E6E1D6] py-8"
                  >
                    <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16">
                      <motion.div
                        key={currentSlide.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className="bg-[#18181B] text-[#FAF9F5] border border-[#00838B] rounded-3xl p-8 sm:p-10 shadow-md relative overflow-hidden"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                          <div className="lg:col-span-8 space-y-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-lg bg-[#00838B] text-white text-xs font-bold">
                                <Megaphone className="w-3.5 h-3.5" />
                                <span>
                                  {isAr
                                    ? currentSlide.badgeAr
                                    : currentSlide.badgeEn}
                                </span>
                              </span>
                              {currentSlide.highlightCode && (
                                <span className="px-3.5 py-1 rounded-lg bg-white/10 text-[#00838B] border border-[#00838B]/40 text-xs font-mono-tabular font-bold">
                                  {currentSlide.highlightCode}
                                </span>
                              )}
                            </div>

                            <h2 className="text-xl sm:text-2xl font-bold text-[#FAF9F5] leading-snug">
                              {isAr
                                ? currentSlide.titleAr
                                : currentSlide.titleEn}
                            </h2>

                            <p className="text-xs sm:text-sm text-[#D6CEBF] leading-relaxed max-w-3xl">
                              {isAr
                                ? currentSlide.subtitleAr
                                : currentSlide.subtitleEn}
                            </p>
                          </div>

                          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-4">
                            <button
                              type="button"
                              onClick={() =>
                                navigateToPage(currentSlide.targetPage)
                              }
                              className="px-7 py-3.5 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                            >
                              <span>
                                {isAr
                                  ? currentSlide.ctaTextAr
                                  : currentSlide.ctaTextEn}
                              </span>
                              <ArrowUpRight className="w-4 h-4" />
                            </button>

                            {activeSlides.length > 1 && (
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActivePromoIndex(
                                      (prev) =>
                                        (prev - 1 + activeSlides.length) %
                                        activeSlides.length
                                    )
                                  }
                                  aria-label={
                                    isAr ? 'الإعلان السابق' : 'Previous slide'
                                  }
                                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#FAF9F5] transition-colors"
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                                <span className="text-xs font-mono-tabular text-[#D6CEBF] px-1.5">
                                  {safeIdx + 1} / {activeSlides.length}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActivePromoIndex(
                                      (prev) => (prev + 1) % activeSlides.length
                                    )
                                  }
                                  aria-label={
                                    isAr ? 'الإعلان التالي' : 'Next slide'
                                  }
                                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#FAF9F5] transition-colors"
                                >
                                  <ChevronLeft className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </section>
                );
              })()}

              {/* SECTION 1: Spacious Minimalist Luxury Hero with Architectural Engineering Design (Not a Product Card) */}
              <section className="border-b border-[#E6E1D6] bg-gradient-to-b from-[#FFFFFF] to-[#FAF9F5]">
                <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 py-16 sm:py-24">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
                    {/* Hero Typography & Primary Route */}
                    <motion.div
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className="lg:col-span-7 flex flex-col justify-between py-2"
                    >
                      <div>
                        <p className="text-xs font-mono-tabular tracking-widest uppercase text-[#00838B] font-semibold mb-4">
                          {isAr
                            ? 'الوكيل والموزع المعتمد · FALCONS TOOLS & OKHR TOOLS'
                            : 'OFFICIAL DISTRIBUTOR · FALCONS TOOLS & OKHR TOOLS'}
                        </p>

                        <h1
                          className="font-bold text-[#18181B] tracking-tight leading-[1.2] mb-6 max-w-2xl"
                          style={{
                            fontSize: 'clamp(2.15rem, 3.6vw, 3.4rem)',
                            textWrap: 'balance',
                          }}
                        >
                          {isAr
                            ? siteConfig.heroTitleAr
                            : siteConfig.heroTitleEn}
                        </h1>

                        <p className="text-base text-[#57534E] leading-relaxed max-w-2xl mb-10">
                          {isAr
                            ? siteConfig.heroSubtitleAr
                            : siteConfig.heroSubtitleEn}
                        </p>
                      </div>

                      {/* Hero Action Row & Interactive Brand Cards */}
                      <div className="space-y-8">
                        <div className="flex flex-wrap items-center gap-3.5">
                          <button
                            type="button"
                            onClick={() => navigateToPage('products')}
                            className="px-7 py-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] font-bold text-xs sm:text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
                          >
                            <span>
                              {isAr
                                ? 'تصفح صفحة المنتجات الكاملة'
                                : 'Explore All Products'}
                            </span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => navigateToPage('branches')}
                            className="px-6 py-4 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
                          >
                            <MapPin className="w-4 h-4 text-[#00838B]" />
                            <span>
                              {isAr
                                ? 'خريطة الفروع التفاعلية'
                                : 'Interactive Branches Map'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => navigateToPage('tracking')}
                            className="px-6 py-4 rounded-xl bg-white border border-[#D6CEBF] hover:border-[#00838B] text-[#18181B] font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
                          >
                            <PackageSearch className="w-4 h-4 text-[#00838B]" />
                            <span>
                              {isAr
                                ? 'تتبع شحنة أو فحص كفالة'
                                : 'Track Order & Warranty'}
                            </span>
                          </button>
                        </div>

                        {/* Core Brands Showcase Filter Cards */}
                        <div
                          id="brands"
                          className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2"
                        >
                          {brandConfigs.map((bCfg) => (
                            <motion.button
                              key={bCfg.id}
                              type="button"
                              whileHover={{ y: -3 }}
                              onClick={() => {
                                setSelectedBrand(bCfg.id);
                                navigateToPage('products');
                              }}
                              className="p-5 rounded-2xl border bg-white text-[#18181B] border-[#E6E1D6] hover:border-[#00838B] text-start transition-all"
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="font-mono-tabular font-bold text-sm text-[#00838B]">
                                  {bCfg.name}
                                </span>
                                <Award className="w-4 h-4 text-[#00838B]" />
                              </div>
                              <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed">
                                {isAr ? bCfg.taglineAr : bCfg.taglineEn}
                              </p>
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    </motion.div>

                    {/* Right/Left Hero Bespoke Architectural & Engineering Graphic Design (Instead of a Product Card) */}
                    <motion.div
                      initial={{ opacity: 0, y: 24, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.55, delay: 0.1, ease: 'easeOut' }}
                      className="lg:col-span-5"
                    >
                      <HeroEngineeringDesign
                        lang={lang}
                        branchesCount={branches.length}
                        onNavigate={navigateToPage}
                        onSelectBrandCatalog={(bId) => {
                          setSelectedBrand(bId);
                          navigateToPage('products');
                        }}
                      />
                    </motion.div>
                  </div>

                  {/* Full-Width 4-Column Quantitative Proof Strip Below Hero Split (Scroll-Animated) */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-16 pt-12 border-t border-[#E6E1D6]">
                    {[
                      {
                        stat: '2014 — 2026',
                        descAr:
                          'أكثر من 12 عاماً من الريادة الهندسية تحت مظلة شركة أبناء وليد عبود',
                        descEn:
                          '12+ years of industrial hardware leadership by Walid Abboud & Sons',
                      },
                      {
                        stat: `${branches.length} ${isAr ? 'فروع رئيسية' : 'Regional Hubs'}`,
                        descAr:
                          'تغطية لوجستية مباشرة في سرمدا (إدلب)، جادة الخندق (حلب)، والخريبات (طرطوس)',
                        descEn:
                          'Direct showrooms & distribution in Sarmada, Aleppo, and Tartus',
                      },
                      {
                        stat: '100% Brushless',
                        descAr:
                          'اعتمادية صناعية عالية مع كفالة ذهبية لمدة 12 شهراً على المعدات الكهربائية',
                        descEn:
                          'High-efficiency brushless engineering backed by 12-month warranty',
                      },
                      {
                        stat: 'B2B & Retail',
                        descAr:
                          'تسعير مرن يخدم المهندس الفرد وتاجر الجملة وشركات المقاولات الكبرى',
                        descEn:
                          'Dual retail and wholesale inquiry workflows with instant WhatsApp dispatch',
                      },
                    ].map((item, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-30px' }}
                        whileHover={{ y: -4 }}
                        transition={{
                          duration: 0.4,
                          delay: idx * 0.08,
                          ease: 'easeOut',
                        }}
                        className="bg-white border border-[#E6E1D6] hover:border-[#00838B] rounded-2xl p-6 transition-colors"
                      >
                        <span className="text-xl font-bold font-mono-tabular text-[#18181B] block mb-1">
                          {item.stat}
                        </span>
                        <span className="text-xs text-[#57534E] leading-relaxed block">
                          {isAr ? item.descAr : item.descEn}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>

              {/* FALCONS identity ticker + animated stats (count-up on scroll) */}
              <BrandTicker isAr={isAr} />
              <BrandStatsStrip isAr={isAr} />

              {/* SECTION 1.5: Interactive Mouse-Scroll Engineering Anatomy Showcase */}
              <InteractiveScrollShowcase
                lang={lang}
                onNavigate={navigateToPage}
                onSelectBrandCatalog={(bId) => {
                  setSelectedBrand(bId);
                  navigateToPage('products');
                }}
              />

              {/* SECTION 2: Curated 3-Piece Signature Selection (Scroll-Animated) */}
              <section
                id="signature-hardware"
                className="py-20 sm:py-24 border-b border-[#E6E1D6]"
              >
                <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12"
                  >
                    <div>
                      <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold mb-2">
                        {isAr
                          ? 'مختارات النخبة من معدات دُسُر · CURATED SIGNATURE HARDWARE'
                          : 'CURATED SIGNATURE HARDWARE · FALCONS & OKHR'}
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B]">
                        {isAr
                          ? 'إصدارات القمة المختارة من Falcons Tools و OKHR Tools'
                          : 'Flagship Selections from Falcons Tools & OKHR Tools'}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigateToPage('products')}
                      className="px-6 py-3 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>
                        {isAr
                          ? `انتقل إلى صفحة المنتجات الكاملة (${products.length} معدة)`
                          : `Open Full Products Page (${products.length} Tools)`}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[#00838B]" />
                    </button>
                  </motion.div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {products.slice(0, 3).map((product, idx) => {
                      const cat = CATEGORIES.find(
                        (c) => c.id === product.categoryId
                      );
                      const cartItem = cartItems.find(
                        (i) => i.productId === product.id
                      );
                      return (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, y: 24 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: '-30px' }}
                          transition={{
                            duration: 0.4,
                            delay: idx * 0.09,
                            ease: 'easeOut',
                          }}
                        >
                          <ProductCard
                            product={product}
                            category={cat}
                            lang={lang}
                            orderMode={orderMode}
                            isCompared={comparedIds.includes(product.id)}
                            inCartQty={cartItem?.quantity || 0}
                            onAddToCart={handleAddToCart}
                            onDirectWhatsApp={(p) => handleDirectWhatsApp(p)}
                            onToggleCompare={handleToggleCompare}
                            onOpenDetail={setDetailProduct}
                          />
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* SECTION 2.5: Interactive Branches & Syria Logistics Radar Section on Home (خريطة الفروع التفاعلية مع أنميشن السكرول) */}
              <section
                id="home-interactive-map"
                aria-label={
                  isAr
                    ? 'خريطة الفروع وشبكة الإمداد التفاعلية'
                    : 'Interactive Branches & Supply Network Map'
                }
                className="py-20 sm:py-24 border-b border-[#E6E1D6] bg-white"
              >
                <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 space-y-10">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="flex flex-col sm:flex-row sm:items-end justify-between gap-6"
                  >
                    <div>
                      <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold mb-2">
                        {isAr
                          ? 'خريطة الفروع التفاعلية · INTERACTIVE SHOWROOMS & LOGISTICS MAP'
                          : 'INTERACTIVE SYRIA BRANCHES & LOGISTICS NETWORK'}
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B]">
                        {isAr
                          ? 'شبكة فروع شركة دُسُر في سرمدا وحلب وطرطوس'
                          : 'Dussur Regional Hubs in Sarmada, Aleppo & Tartus'}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigateToPage('branches')}
                      className="px-6 py-3 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>
                        {isAr
                          ? 'صفحة الفروع الكاملة والتفاصيل'
                          : 'Open Dedicated Branches Page'}
                      </span>
                    </button>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                  >
                    <InteractiveBranchesMap
                      branches={branches}
                      selectedBranch={selectedBranch}
                      lang={lang}
                      compact
                      onSelectBranch={(b) => {
                        setSelectedBranch(b);
                        triggerToast(
                          isAr
                            ? `تم اعتماد "${b.cityAr}" كفرع التجهيز والاستلام`
                            : `Selected "${b.cityEn}" as active fulfillment branch`
                        );
                      }}
                    />
                  </motion.div>
                </div>
              </section>

              {/* SECTION 3: Bottom Marketing Posts Section (قسم سفلي للبوستات والمنشورات التسويقية) */}
              <section
                id="marketing-posts"
                aria-label={
                  isAr
                    ? 'البوستات والمنشورات التسويقية'
                    : 'Marketing Posts & Spotlights'
                }
                className="bg-[#FAF9F5] py-20 sm:py-24"
              >
                <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-16">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12"
                  >
                    <div>
                      <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold mb-2">
                        {isAr
                          ? 'المنشورات والبوستات التسويقية · DUSSUR MARKETING POSTS'
                          : 'DUSSUR MARKETING SPOTLIGHTS & CAMPAIGNS'}
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B]">
                        {isAr
                          ? 'أحدث البوستات التسويقية وإصدارات Falcons و OKHR'
                          : 'Latest Marketing Posts & Industrial Spotlights'}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#57534E] mt-1.5">
                        {isAr
                          ? 'تغطيات تسويقية لأحدث المعدات الصناعية وحملات التوريد المعتمدة من شركة دُسُر التجارية.'
                          : 'Editorial marketing spotlights featuring flagship Falcons Tools & OKHR Tools hardware.'}
                      </p>
                    </div>
                  </motion.div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {marketingPosts.map((post, idx) => {
                      const linkedProduct = post.linkedModelCode
                        ? products.find(
                            (p) =>
                              p.modelCode.toUpperCase() ===
                              post.linkedModelCode?.toUpperCase()
                          )
                        : undefined;

                      return (
                        <motion.article
                          key={post.id}
                          initial={{ opacity: 0, y: 18 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: '-30px' }}
                          whileHover={{ y: -4 }}
                          transition={{
                            duration: 0.35,
                            delay: idx * 0.06,
                            ease: 'easeOut',
                          }}
                          className="bg-[#FAF9F5] border border-[#E6E1D6] hover:border-[#00838B] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors shadow-xs"
                        >
                          <div>
                            {/* Post Top Meta Bar */}
                            <div className="px-6 py-3.5 bg-white border-b border-[#EFECE6] flex items-center justify-between gap-2">
                              <span className="px-2.5 py-1 rounded-md bg-[#18181B] text-[#00838B] text-[11px] font-bold truncate">
                                {isAr ? post.tagAr : post.tagEn}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-md bg-[#FAF9F5] border border-[#E6E1D6] text-[11px] font-mono-tabular font-bold text-[#18181B] shrink-0">
                                {post.brand}
                              </span>
                            </div>

                            {/* Post Studio Visual Header */}
                            <div className="h-60 bg-[#F3F1EC] border-b border-[#EFECE6] relative flex items-center justify-center overflow-hidden">
                              {linkedProduct ? (
                                <div className="w-full h-full">
                                  <ProductIllustration
                                    type={linkedProduct.illustrationType}
                                    brand={linkedProduct.brand}
                                    modelCode={linkedProduct.modelCode}
                                    customImageUrl={
                                      post.imageUrl ||
                                      linkedProduct.customImageUrl
                                    }
                                  />
                                </div>
                              ) : post.imageUrl ? (
                                <img
                                  src={post.imageUrl}
                                  alt={isAr ? post.titleAr : post.titleEn}
                                  className="max-h-full max-w-full object-contain p-4"
                                />
                              ) : null}
                            </div>

                            {/* Post Editorial Copy */}
                            <div className="p-7">
                              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#78716C] mb-2.5">
                                <span>{post.date}</span>
                                {post.linkedModelCode && (
                                  <span className="font-bold text-[#00838B]">
                                    MODEL: {post.linkedModelCode}
                                  </span>
                                )}
                              </div>

                              <h3 className="text-base font-bold text-[#18181B] mb-3 leading-snug">
                                {isAr ? post.titleAr : post.titleEn}
                              </h3>

                              <p className="text-xs text-[#57534E] leading-relaxed">
                                {isAr ? post.contentAr : post.contentEn}
                              </p>
                            </div>
                          </div>

                          <div className="px-7 py-4 bg-white border-t border-[#EFECE6] flex items-center justify-between gap-3">
                            {linkedProduct ? (
                              <span className="text-sm font-mono-tabular font-bold text-[#18181B]">
                                ${linkedProduct.retailPrice} USD
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-[#00838B]">
                                {isAr
                                  ? 'متوفر لدى فروع دُسُر'
                                  : 'Available at Showrooms'}
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                if (linkedProduct) {
                                  setDetailProduct(linkedProduct);
                                } else {
                                  navigateToPage('products');
                                }
                              }}
                              className="px-4 py-2 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                            >
                              <span>
                                {isAr ? post.ctaLabelAr : post.ctaLabelEn}
                              </span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#00838B]" />
                            </button>
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Comparison Bar (when 1+ items selected) */}
      {comparedIds.length > 0 && !isCompareOpen && (
        <div className="fixed bottom-5 inset-x-0 z-40 px-4 pointer-events-none flex justify-center">
          <div className="pointer-events-auto bg-[#18181B] text-[#FAF9F5] border border-[#00838B] rounded-2xl px-5 py-3 shadow-2xl flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs">
              <Scale className="w-4 h-4 text-[#00838B]" />
              <span className="font-semibold">
                {isAr
                  ? `مقارنة المعدات (${comparedIds.length}/4)`
                  : `Compare Tools (${comparedIds.length}/4)`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#00838B] text-white text-xs font-bold hover:bg-[#006B72] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? 'عرض جدول المقارنة' : 'Open Comparison Table'}
            </button>
            <button
              type="button"
              onClick={() => setComparedIds([])}
              className="text-xs text-[#D6CEBF] hover:text-white whitespace-nowrap shrink-0"
            >
              {isAr ? 'إلغاء' : 'Clear'}
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 end-5 z-50 bg-[#18181B] text-[#FAF9F5] border border-[#00838B] px-4 py-3 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2"
        >
          <ShieldCheck className="w-4 h-4 text-[#00838B] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Quiet Luxury Multi-Page Footer (Zero Admin Buttons) */}
      <footer className="bg-white border-t border-[#E6E1D6] py-14 px-6 sm:px-12 lg:px-16 text-xs text-[#57534E]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-[#EFECE6]">
            <div className="flex items-start gap-4">
              <FalconEmblem size={56} tone="light" animated={false} className="shrink-0" />
            <div>
              <span className="text-base font-bold text-[#18181B] block mb-1.5">
                {isAr
                  ? 'متجر دُسُر — شركة دُسُر التجارية (شركة أبناء وليد عبود)'
                  : 'Dussur Store — Dussur Trading Co. (Walid Abboud & Sons)'}
              </span>
              <span className="text-xs text-[#78716C]">
                {isAr
                  ? 'تأسست عام 2014 · الوكيل والموزع المعتمد لمعدات Falcons Tools و OKHR Tools في سوريا'
                  : 'Founded in 2014 · Official Distributor of Falcons Tools & OKHR Tools'}
              </span>
            </div>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToPage(item.id)}
                  className="hover:text-[#18181B] font-semibold transition-colors"
                >
                  {isAr ? item.labelAr : item.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                {isAr
                  ? 'الفروع: سرمدا (إدلب) · جادة الخندق (حلب) · الخريبات (طرطوس)'
                  : 'Branches: Sarmada (Idlib) · Aleppo · Tartus'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono-tabular">
              <a
                href={`mailto:${siteConfig.officialEmail}`}
                className="hover:text-[#18181B] transition-colors"
              >
                {siteConfig.officialEmail}
              </a>
              <span aria-hidden="true">·</span>
              <span>FALCONS TOOLS</span>
              <span aria-hidden="true">·</span>
              <span>OKHR TOOLS</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={detailProduct}
        category={
          detailProduct
            ? CATEGORIES.find((c) => c.id === detailProduct.categoryId)
            : undefined
        }
        branches={branches}
        selectedBranch={selectedBranch}
        onSelectBranch={setSelectedBranch}
        lang={lang}
        orderMode={orderMode}
        onToggleOrderMode={setOrderMode}
        onClose={() => setDetailProduct(null)}
        onAddToCart={handleAddToCart}
        onDirectWhatsApp={handleDirectWhatsApp}
      />

      <CompareDrawer
        isOpen={isCompareOpen}
        comparedProducts={comparedProducts}
        lang={lang}
        orderMode={orderMode}
        onClose={() => setIsCompareOpen(false)}
        onRemoveProduct={(id) =>
          setComparedIds((prev) => prev.filter((item) => item !== id))
        }
        onClearAll={() => setComparedIds([])}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        cartItems={cartItems}
        products={products}
        branches={branches}
        selectedBranch={selectedBranch}
        onSelectBranch={setSelectedBranch}
        lang={lang}
        orderMode={orderMode}
        onToggleOrderMode={setOrderMode}
        onUpdateQty={handleUpdateCartQty}
        onClearCart={() => setCartItems([])}
        onClose={() => setIsCartOpen(false)}
        onCreateTrackedOrder={handleCreateTrackedOrder}
        onTrackOrderCode={(trackingCode: string) => {
          setActiveTrackingCode(trackingCode);
          navigateToPage('tracking');
        }}
      />
    </div>
  );
}
