import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  ExternalLink,
  FolderOpen,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  BranchInfo,
  CategoryInfo,
  Language,
  OrderMode,
  Product,
} from '../types/catalog';
import { calculateWholesaleTierPrices } from '../utils/catalogLogic';
import { ProductIllustration } from './ProductIllustration';

interface ProductDetailModalProps {
  product: Product | null;
  category?: CategoryInfo;
  branches: BranchInfo[];
  selectedBranch: BranchInfo;
  onSelectBranch: (branch: BranchInfo) => void;
  lang: Language;
  orderMode: OrderMode;
  onToggleOrderMode: (mode: OrderMode) => void;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  onDirectWhatsApp: (product: Product, qty: number, branch: BranchInfo) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  category,
  branches,
  selectedBranch,
  onSelectBranch,
  lang,
  orderMode,
  onToggleOrderMode,
  onClose,
  onAddToCart,
  onDirectWhatsApp,
}) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeImageUrl, setActiveImageUrl] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    if (product) {
      setQuantity(orderMode === 'wholesale' ? product.wholesaleMinQty : 1);
      setActiveImageUrl(product.customImageUrl);
    }
  }, [product, orderMode]);

  if (!product) return null;

  const isAr = lang === 'ar';

  const handleModeChange = (newMode: OrderMode) => {
    onToggleOrderMode(newMode);
    if (newMode === 'wholesale' && quantity < product.wholesaleMinQty) {
      setQuantity(product.wholesaleMinQty);
    }
  };

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  };

  const galleryList =
    product.galleryImages && product.galleryImages.length > 0
      ? product.galleryImages
      : product.customImageUrl
        ? [product.customImageUrl]
        : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#18181B]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? product.nameAr : product.nameEn}
    >
      <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E1D6] bg-white sticky top-0 z-10">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#57534E] font-mono-tabular">
            <span className="font-bold text-[#18181B]">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.modelCode}</span>
            {product.driveFolderName && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans text-[#00838B] font-semibold">
                  {isAr
                    ? `ملف الصورة: ${product.driveFolderName}`
                    : `Asset: ${product.driveFolderName}`}
                </span>
              </>
            )}
            {category && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans">
                  {isAr ? category.nameAr : category.nameEn}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق التفاصيل' : 'Close details'}
            className="p-2 rounded-lg text-[#57534E] hover:text-[#18181B] hover:bg-[#F3F1EC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contiguous Purchase Module (2-Column Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 items-stretch">
          {/* Left/Right Studio Gallery Column */}
          <div className="lg:col-span-6 flex flex-col bg-white border border-[#E6E1D6] rounded-xl overflow-hidden">
            <div className="flex-1 min-h-[20rem] w-full">
              <ProductIllustration
                type={product.illustrationType}
                brand={product.brand}
                modelCode={product.modelCode}
                customImageUrl={activeImageUrl || product.customImageUrl}
              />
            </div>

            {/* Single Dedicated Product Image Reference Link */}
            {galleryList.length === 1 && product.driveFileId && (
              <div className="px-4 py-2.5 bg-[#FAF9F5] border-t border-[#EFECE6] flex items-center justify-between text-[11px] text-[#78716C]">
                <span>
                  {isAr
                    ? 'صورة استوديو أصلية مخصصة لهذا المنتج (1/1)'
                    : 'Dedicated Original Studio Image (1/1)'}
                </span>
                <a
                  href={`https://drive.google.com/file/d/${product.driveFileId}/view`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00838B] hover:underline font-semibold inline-flex items-center gap-1"
                >
                  <FolderOpen className="w-3 h-3" />
                  <span>{isAr ? 'عرض الصورة الأصلية' : 'View Original'}</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            )}

            {/* Multi-Angle Studio Thumbnails (only if a product has >1 photos) */}
            {galleryList.length > 1 && (
              <div className="px-4 py-3 bg-[#FAF9F5] border-t border-[#EFECE6]">
                <div className="flex items-center justify-between text-[11px] text-[#78716C] mb-2">
                  <span>
                    {isAr
                      ? `زوايا تصوير الاستوديو (${galleryList.length} صور)`
                      : `Studio Angles (${galleryList.length} photos)`}
                  </span>
                  {product.driveFolderId && (
                    <a
                      href={`https://drive.google.com/drive/folders/${product.driveFolderId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#00838B] hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      <FolderOpen className="w-3 h-3" />
                      <span>{isAr ? 'مجلد Drive' : 'Drive Folder'}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {galleryList.map((imgUrl, idx) => {
                    const isSelected =
                      (activeImageUrl || product.customImageUrl) === imgUrl;
                    return (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => setActiveImageUrl(imgUrl)}
                        className={`w-14 h-14 rounded-lg border overflow-hidden shrink-0 bg-white p-1 transition-all ${
                          isSelected
                            ? 'border-[#00838B] ring-2 ring-[#00838B]/30'
                            : 'border-[#E6E1D6] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.modelCode} angle ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Technical Highlights Strip */}
            <div className="p-4 bg-[#F3F1EC]/70 border-t border-[#E6E1D6]">
              <p className="text-xs text-[#78716C] mb-2">
                {isAr
                  ? 'الخصائص الهندسية البارزة'
                  : 'Key Engineering Highlights'}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-tabular font-medium text-[#18181B]">
                {product.quickSpecs.map((spec, idx) => (
                  <React.Fragment key={spec}>
                    {idx > 0 && <span className="text-[#00838B]">·</span>}
                    <span>{spec}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Purchase & Technical Specifications Column */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#18181B] leading-snug mb-3">
                {isAr ? product.nameAr : product.nameEn}
              </h2>
              <p className="text-sm text-[#57534E] leading-relaxed mb-6">
                {isAr ? product.descriptionAr : product.descriptionEn}
              </p>

              {/* Retail vs Wholesale Mode Switcher */}
              <div className="p-1 bg-[#EFECE4] rounded-lg grid grid-cols-2 gap-1 mb-4">
                <button
                  type="button"
                  onClick={() => handleModeChange('retail')}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    orderMode === 'retail'
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#57534E] hover:text-[#18181B]'
                  }`}
                >
                  {isAr
                    ? `شراء تجزئة ($${product.retailPrice})`
                    : `Retail ($${product.retailPrice})`}
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('wholesale')}
                  className={`py-2 px-2 rounded-md text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 ${
                    orderMode === 'wholesale'
                      ? 'bg-[#18181B] text-[#FAF9F5] shadow-xs'
                      : 'text-[#57534E] hover:text-[#18181B]'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 text-[#22B2BC] shrink-0" />
                  <span className="truncate">
                    {isAr
                      ? 'جملة التجار (-15% / -20%)'
                      : 'B2B Tiers (-15% / -20%)'}
                  </span>
                </button>
              </div>

              {/* Dedicated 15% & 20% B2B Dealer Wholesale Pricing Cards */}
              {(() => {
                const { tier15Price, tier20Price } = calculateWholesaleTierPrices(
                  product.retailPrice
                );
                const isTier20Active = orderMode === 'wholesale' && quantity >= 10;
                const isTier15Active = orderMode === 'wholesale' && quantity < 10;
                return (
                  <div className="grid grid-cols-2 gap-2.5 mb-5">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleOrderMode('wholesale');
                        setQuantity(product.wholesaleMinQty);
                      }}
                      className={`text-start p-3 rounded-xl border transition-all ${
                        isTier15Active
                          ? 'bg-[#00838B]/10 border-[#00838B] ring-1 ring-[#00838B]/40'
                          : 'bg-white border-[#E6E1D6] hover:border-[#00838B]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[11px] font-bold text-[#00838B] whitespace-nowrap">
                          {isAr ? 'جملة · خصم 15%' : 'Dealer · -15%'}
                        </span>
                        <span className="text-[10px] font-mono-tabular text-[#78716C] whitespace-nowrap">
                          {isAr
                            ? `${product.wholesaleMinQty}–9 قطع`
                            : `${product.wholesaleMinQty}–9 pcs`}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold font-mono-tabular text-[#18181B]">
                          ${tier15Price}
                        </span>
                        <span className="text-[11px] font-mono-tabular text-[#78716C] line-through">
                          ${product.retailPrice}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onToggleOrderMode('wholesale');
                        setQuantity(Math.max(10, product.wholesaleMinQty * 2));
                      }}
                      className={`text-start p-3 rounded-xl border transition-all ${
                        isTier20Active
                          ? 'bg-[#00838B] text-white border-[#00838B] shadow-md'
                          : 'bg-[#00838B]/8 border-[#00838B]/40 hover:border-[#00838B]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span
                          className={`text-[11px] font-bold whitespace-nowrap ${
                            isTier20Active ? 'text-white' : 'text-[#006B72]'
                          }`}
                        >
                          {isAr ? 'جملة كبرى · 20%' : 'Bulk · -20%'}
                        </span>
                        <span
                          className={`text-[10px] font-mono-tabular whitespace-nowrap ${
                            isTier20Active ? 'text-white/85' : 'text-[#57534E]'
                          }`}
                        >
                          {isAr ? '10+ قطع' : '10+ pcs'}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`text-lg font-bold font-mono-tabular ${
                            isTier20Active ? 'text-white' : 'text-[#006B72]'
                          }`}
                        >
                          ${tier20Price}
                        </span>
                        <span
                          className={`text-[11px] font-mono-tabular line-through ${
                            isTier20Active ? 'text-white/70' : 'text-[#78716C]'
                          }`}
                        >
                          ${product.retailPrice}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })()}

              {/* Technical Specifications Table */}
              <div className="bg-white border border-[#E6E1D6] rounded-xl overflow-hidden mb-6">
                <div className="px-4 py-2.5 bg-[#F3F1EC] border-b border-[#E6E1D6] text-xs font-semibold text-[#18181B]">
                  {isAr
                    ? 'جدول المواصفات الفنية المعتمدة'
                    : 'Certified Technical Specifications'}
                </div>
                <dl className="divide-y divide-[#F3F1EC] text-xs">
                  {product.technicalSpecs ? (
                    <>
                      <div className="grid grid-cols-3 px-4 py-2.5">
                        <dt className="text-[#78716C]">
                          {isAr ? 'المواصفة الأساسية' : 'Key Specification'}
                        </dt>
                        <dd className="col-span-2 font-mono-tabular font-medium text-[#18181B]">
                          {product.technicalSpecs.voltage}
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 px-4 py-2.5">
                        <dt className="text-[#78716C]">
                          {isAr ? 'الميزة الفنية' : 'Technical Feature'}
                        </dt>
                        <dd className="col-span-2 font-mono-tabular font-medium text-[#18181B]">
                          {product.technicalSpecs.powerOrTorque}
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 px-4 py-2.5">
                        <dt className="text-[#78716C]">
                          {isAr ? 'المكوّن / الخاصية' : 'Component / Feature'}
                        </dt>
                        <dd className="col-span-2 font-mono-tabular font-medium text-[#18181B]">
                          {product.technicalSpecs.rpm}
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 px-4 py-2.5">
                        <dt className="text-[#78716C]">
                          {isAr ? 'الوزن الصافي' : 'Net Weight'}
                        </dt>
                        <dd className="col-span-2 font-mono-tabular font-medium text-[#18181B]">
                          {product.technicalSpecs.weight}
                        </dd>
                      </div>
                      <div className="grid grid-cols-3 px-4 py-2.5">
                        <dt className="text-[#78716C]">
                          {isAr ? 'الضمان والكفالة' : 'Warranty'}
                        </dt>
                        <dd className="col-span-2 font-medium text-[#00838B] flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {isAr
                              ? product.technicalSpecs.warrantyAr
                              : product.technicalSpecs.warrantyEn}
                          </span>
                        </dd>
                      </div>
                    </>
                  ) : (
                    (product.specs || []).map((s, idx) => (
                      <div key={idx} className="grid grid-cols-3 px-4 py-2.5">
                        <dt className="text-[#78716C]">
                          {isAr ? s.labelAr : s.labelEn}
                        </dt>
                        <dd className="col-span-2 font-mono-tabular font-medium text-[#18181B]">
                          {s.value}
                        </dd>
                      </div>
                    ))
                  )}
                </dl>
              </div>
            </div>

            {/* Quantity + Branch Selection + Action CTAs */}
            <div className="space-y-4 pt-4 border-t border-[#E6E1D6]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Quantity Stepper */}
                <div>
                  <label className="block text-xs text-[#78716C] mb-1">
                    {isAr ? 'الكمية المطلوبة' : 'Quantity'}
                  </label>
                  <div className="flex items-center justify-between bg-white border border-[#D6CEBF] rounded-lg px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label={isAr ? 'إنقاص الكمية' : 'Decrease quantity'}
                      className="p-1 text-[#57534E] hover:text-[#18181B]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono-tabular font-bold text-sm text-[#18181B]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'}
                      className="p-1 text-[#57534E] hover:text-[#18181B]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Branch Selector */}
                <div>
                  <label
                    htmlFor="modal-branch-select"
                    className="block text-xs text-[#78716C] mb-1"
                  >
                    {isAr ? 'فرع الاستلام أو التجهيز' : 'Fulfillment Branch'}
                  </label>
                  <div className="relative">
                    <select
                      id="modal-branch-select"
                      value={selectedBranch.id}
                      onChange={(e) => {
                        const found = branches.find(
                          (b) => b.id === e.target.value
                        );
                        if (found) onSelectBranch(found);
                      }}
                      className="w-full bg-white border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-medium text-[#18181B] focus:outline-none focus:border-[#00838B]"
                    >
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {isAr ? b.cityAr : b.cityEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {(() => {
                const { tier15Price, tier20Price } = calculateWholesaleTierPrices(
                  product.retailPrice
                );
                const activeWholesaleDiscount = quantity >= 10 ? 20 : 15;
                const activeWholesaleUnit =
                  quantity >= 10 ? tier20Price : tier15Price;
                const activeWholesaleSubtotal = Number(
                  (activeWholesaleUnit * quantity).toFixed(2)
                );

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleAdd}
                      className="py-3 px-4 rounded-xl text-xs font-bold bg-[#00838B] text-white hover:bg-[#006B72] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                    >
                      {addedFeedback ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>
                            {isAr ? 'تمت الإضافة للسلة' : 'Added to Cart'}
                          </span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>
                            {orderMode === 'wholesale'
                              ? isAr
                                ? `إضافة للجملة -${activeWholesaleDiscount}% ($${activeWholesaleSubtotal})`
                                : `Add B2B -${activeWholesaleDiscount}% ($${activeWholesaleSubtotal})`
                              : isAr
                                ? `إضافة للسلة ($${product.retailPrice * quantity})`
                                : `Add to Cart ($${product.retailPrice * quantity})`}
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onDirectWhatsApp(product, quantity, selectedBranch)
                      }
                      className="py-3 px-4 rounded-xl text-xs font-bold bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4 text-[#22B2BC]" />
                      <span>
                        {isAr
                          ? 'اطلب مباشرة عبر واتساب'
                          : 'Direct WhatsApp Order'}
                      </span>
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
