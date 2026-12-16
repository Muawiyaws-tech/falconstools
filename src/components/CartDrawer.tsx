import React, { useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  BranchInfo,
  CartItem,
  Language,
  OrderMode,
  Product,
  TrackedOrder,
} from '../types/catalog';
import {
  calculateCartTotals,
  generateWhatsAppMessage,
} from '../utils/catalogLogic';

interface CartDrawerProps {
  isOpen: boolean;
  cartItems: CartItem[];
  products: Product[];
  branches: BranchInfo[];
  selectedBranch: BranchInfo;
  onSelectBranch: (branch: BranchInfo) => void;
  lang: Language;
  orderMode: OrderMode;
  onToggleOrderMode: (mode: OrderMode) => void;
  onUpdateQty: (productId: string, qty: number) => void;
  onClearCart: () => void;
  onCreateTrackedOrder?: (order: TrackedOrder) => void;
  onTrackOrderCode?: (trackingCode: string) => void;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  cartItems,
  products,
  branches,
  selectedBranch,
  onSelectBranch,
  lang,
  orderMode,
  onToggleOrderMode,
  onUpdateQty,
  onClearCart,
  onCreateTrackedOrder,
  onTrackOrderCode,
  onClose,
}) => {
  if (!isOpen) return null;

  const isAr = lang === 'ar';
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [generatedTrackingCode, setGeneratedTrackingCode] = useState<
    string | null
  >(null);

  const totals = calculateCartTotals(cartItems, products, orderMode);

  const whatsappText = generateWhatsAppMessage({
    items: cartItems,
    products,
    orderMode,
    branch: selectedBranch,
    customerName,
    customerPhone,
    notes,
    lang,
  });

  const whatsappHref = `https://wa.me/${selectedBranch.whatsapp}?text=${encodeURIComponent(
    whatsappText
  )}`;

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleConfirmOrderAndTrack = () => {
    const code =
      generatedTrackingCode ||
      `DSR-2026-${Math.floor(1100 + Math.random() * 8800)}`;
    setGeneratedTrackingCode(code);
    setOrderSubmitted(true);

    if (onCreateTrackedOrder) {
      const mappedItems = cartItems
        .map((ci) => {
          const p = products.find((prod) => prod.id === ci.productId);
          if (!p) return null;
          return {
            modelCode: p.modelCode,
            brand: p.brand,
            nameAr: p.nameAr,
            nameEn: p.nameEn,
            quantity: ci.quantity,
            unitPrice: p.retailPrice,
            warrantyCode: `WR-${p.brand.slice(0, 2)}-2026-${Math.floor(100 + Math.random() * 899)}`,
          };
        })
        .filter(Boolean) as TrackedOrder['items'];

      const newTracked: TrackedOrder = {
        id: `trk-${Date.now()}`,
        trackingCode: code,
        customerName:
          customerName.trim() ||
          (isAr ? 'عميل متجر دُسُر المعتمد' : 'Verified Dussur Customer'),
        customerPhone: customerPhone.trim() || '+963 900 140 001',
        branchId: selectedBranch.id,
        branchNameAr: selectedBranch.cityAr,
        branchNameEn: selectedBranch.cityEn,
        destinationAr: notes.trim() || selectedBranch.cityAr,
        destinationEn: notes.trim() || selectedBranch.cityEn,
        orderMode,
        createdAt: new Date().toISOString().slice(0, 10),
        estimatedDeliveryAr:
          'تم تسجيل الطلب — جاري الفحص الهندسي والتجهيز في الفرع',
        estimatedDeliveryEn:
          'Order Registered — Engineering QC & Packaging in Progress',
        currentStage: 2,
        notesAr:
          notes.trim() ||
          'تم توثيق الطلبية وإصدار رقم التتبع الإلكتروني وشهادات الكفالة.',
        notesEn:
          notes.trim() ||
          'Order logged with digital tracking code and warranty registration.',
        totalAmount:
          orderMode === 'wholesale'
            ? totals.estimatedWholesaleTotal
            : totals.estimatedRetailTotal,
        items: mappedItems,
      };
      onCreateTrackedOrder(newTracked);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18181B]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'سلة المشتريات وطلب الجملة' : 'Shopping Bag & B2B Quote'}
    >
      <div className="bg-[#FAF9F5] border-s border-[#E6E1D6] w-full max-w-lg h-full flex flex-col justify-between shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-white border-b border-[#E6E1D6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#00838B]" />
            <div>
              <h2 className="text-base font-bold text-[#18181B]">
                {orderMode === 'wholesale'
                  ? isAr
                    ? 'حافظة طلب تسعيرة الجملة للتجار'
                    : 'B2B Wholesale Quote Portfolio'
                  : isAr
                    ? 'سلة المشتريات المعتمدة'
                    : 'Official Shopping Bag'}
              </h2>
              <p className="text-xs text-[#78716C] font-mono-tabular">
                {isAr
                  ? `${totals.totalItems} قطعة مختارة`
                  : `${totals.totalItems} units selected`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق السلة' : 'Close cart'}
            className="p-2 rounded-lg text-[#57534E] hover:text-[#18181B] hover:bg-[#F3F1EC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Retail vs Wholesale Switch */}
          <div className="p-1 bg-[#EFECE4] rounded-lg grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => onToggleOrderMode('retail')}
              className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                orderMode === 'retail'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              {isAr ? 'شراء تجزئة مباشر' : 'Direct Retail Order'}
            </button>
            <button
              type="button"
              onClick={() => onToggleOrderMode('wholesale')}
              className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 ${
                orderMode === 'wholesale'
                  ? 'bg-[#18181B] text-[#FAF9F5] shadow-xs'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-[#22B2BC]" />
              <span>
                {isAr ? 'جملة التجار (-15% / -20%)' : 'B2B Dealer (-15% / -20%)'}
              </span>
            </button>
          </div>

          {cartItems.length === 0 ? (
            <div className="text-center py-14 bg-white border border-[#E6E1D6] rounded-xl p-6">
              <ShoppingBag className="w-10 h-10 text-[#00838B] mx-auto mb-3 opacity-80" />
              <p className="text-sm font-semibold text-[#18181B] mb-1">
                {isAr ? 'السلة فارغة حالياً' : 'Your bag is currently empty'}
              </p>
              <p className="text-xs text-[#78716C]">
                {isAr
                  ? 'تصفح كتالوج معدات FALCONS و OKHR وأضف المنتجات المطلوبة.'
                  : 'Browse the FALCONS & OKHR catalog to add professional tools.'}
              </p>
            </div>
          ) : (
            <>
              {orderMode === 'wholesale' && (
                <div className="p-3.5 rounded-xl bg-[#00838B]/10 border border-[#00838B]/40 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-[#006B72]">
                    <span>
                      {isAr
                        ? `شريحة خصم التجار المفعّلة: خصم ${totals.estimatedWholesaleDiscountPercent}%`
                        : `Active B2B Dealer Tier: ${totals.estimatedWholesaleDiscountPercent}% OFF`}
                    </span>
                    <span className="font-mono-tabular">
                      -{totals.estimatedWholesaleDiscountPercent}%
                    </span>
                  </div>
                  <p className="text-[11px] text-[#57534E]">
                    {totals.estimatedWholesaleDiscountPercent === 20
                      ? isAr
                        ? 'ممتاز! تم تفعيل أعلى خصم جملة للتجار (20%) على كامل الفاتورة.'
                        : 'Top 20% Bulk Dealer discount unlocked on your entire order.'
                      : isAr
                        ? `أضف ${Math.max(1, 10 - totals.totalItems)} قطع إضافية (أو اطلب بقيمة $1000+) للانتقال من خصم 15% إلى خصم 20% للجملة الكبرى.`
                        : `Add ${Math.max(1, 10 - totals.totalItems)} more units (or $1,000+ retail ref) to upgrade from 15% to 20% Bulk Dealer discount.`}
                  </p>
                </div>
              )}

              {/* Itemized List */}
              <div className="space-y-3">
                {cartItems.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  if (!product) return null;
                  const activeUnit =
                    orderMode === 'wholesale'
                      ? Number(
                          (
                            product.retailPrice *
                            (1 - totals.estimatedWholesaleDiscountPercent / 100)
                          ).toFixed(2)
                        )
                      : product.retailPrice;
                  return (
                    <div
                      key={item.productId}
                      className="bg-white border border-[#E6E1D6] rounded-xl p-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#00838B] font-semibold">
                          <span>{product.brand}</span>
                          <span>·</span>
                          <span>{product.modelCode}</span>
                        </div>
                        <h4 className="text-sm font-semibold text-[#18181B] truncate">
                          {isAr ? product.nameAr : product.nameEn}
                        </h4>
                        <p className="text-xs font-mono-tabular text-[#57534E] mt-0.5">
                          {orderMode === 'wholesale'
                            ? isAr
                              ? `سعر التاجر (-${totals.estimatedWholesaleDiscountPercent}%): $${activeUnit} × ${item.quantity} = $${Number((activeUnit * item.quantity).toFixed(2))}`
                              : `Dealer (-${totals.estimatedWholesaleDiscountPercent}%): $${activeUnit} × ${item.quantity} = $${Number((activeUnit * item.quantity).toFixed(2))}`
                            : `$${product.retailPrice} × ${item.quantity} = $${
                                product.retailPrice * item.quantity
                              }`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-2 py-1">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.productId, item.quantity - 1)
                            }
                            aria-label={isAr ? 'إنقاص الكمية' : 'Decrease'}
                            className="p-1 text-[#57534E] hover:text-[#18181B]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono-tabular font-bold text-[#18181B]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.productId, item.quantity + 1)
                            }
                            aria-label={isAr ? 'زيادة الكمية' : 'Increase'}
                            className="p-1 text-[#57534E] hover:text-[#18181B]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, 0)}
                          aria-label={isAr ? 'حذف العنصر' : 'Remove item'}
                          className="p-1.5 text-[#78716C] hover:text-[#991B1B]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Branch & Customer Details Form */}
              <div className="bg-white border border-[#E6E1D6] rounded-xl p-4 space-y-3.5">
                <h3 className="text-xs font-bold text-[#18181B] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#00838B]" />
                  <span>
                    {isAr
                      ? 'تحديد الفرع وبيانات التواصل'
                      : 'Branch & Customer Details'}
                  </span>
                </h3>

                <div>
                  <label
                    htmlFor="cart-branch-select"
                    className="block text-xs text-[#78716C] mb-1"
                  >
                    {isAr ? 'الفرع الأقرب لخدمتكم' : 'Preferred Dussur Branch'}
                  </label>
                  <select
                    id="cart-branch-select"
                    value={selectedBranch.id}
                    onChange={(e) => {
                      const b = branches.find(
                        (br) => br.id === e.target.value
                      );
                      if (b) onSelectBranch(b);
                    }}
                    className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-medium text-[#18181B] focus:outline-none focus:border-[#00838B]"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {isAr ? b.cityAr : b.cityEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="cart-customer-name"
                      className="block text-xs text-[#78716C] mb-1"
                    >
                      {isAr ? 'الاسم أو اسم الشركة' : 'Name / Company'}
                    </label>
                    <input
                      id="cart-customer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={
                        isAr ? 'مثال: شركة العمران' : 'e.g. Al-Omran Co.'
                      }
                      className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cart-customer-phone"
                      className="block text-xs text-[#78716C] mb-1"
                    >
                      {isAr ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'}
                    </label>
                    <input
                      id="cart-customer-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+963 ..."
                      className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-mono-tabular text-[#18181B] focus:outline-none focus:border-[#00838B]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cart-customer-notes"
                    className="block text-xs text-[#78716C] mb-1"
                  >
                    {isAr ? 'ملاحظات إضافية للطلب' : 'Order Notes'}
                  </label>
                  <input
                    id="cart-customer-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isAr
                        ? 'مثال: يرجى إرسال فاتورة مختومة مع الشحن'
                        : 'e.g. Include stamped invoice with delivery'
                    }
                    className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                  />
                </div>
              </div>

              {/* Live WhatsApp Formatted Preview */}
              <div className="bg-[#F3F1EC] border border-[#E6E1D6] rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-[#57534E]">
                    {isAr
                      ? 'معاينة رسالة الطلب المنسقة للفرع'
                      : 'Formatted WhatsApp Order Preview'}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyOrder}
                    className="text-xs font-medium text-[#00838B] hover:text-[#18181B] flex items-center gap-1"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{isAr ? 'نسخ النص' : 'Copy Text'}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[11px] text-[#18181B] whitespace-pre-wrap font-sans leading-relaxed bg-white p-3 rounded-lg border border-[#E6E1D6] max-h-36 overflow-y-auto">
                  {whatsappText}
                </pre>
              </div>

              {orderSubmitted && (
                <div className="p-4 rounded-xl bg-[#18181B] text-[#FAF9F5] border border-[#00838B] text-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#22B2BC]">
                        {isAr
                          ? `تم توثيق الطلب وإصدار رقم التتبع: ${generatedTrackingCode}`
                          : `Order Logged — Tracking ID: ${generatedTrackingCode}`}
                      </p>
                      <p className="text-[11px] text-[#D6CEBF] mt-0.5">
                        {isAr
                          ? `الفرع المسؤول: ${selectedBranch.cityAr}`
                          : `Fulfillment Hub: ${selectedBranch.cityEn}`}
                      </p>
                    </div>
                    <Check className="w-5 h-5 text-[#22B2BC]" />
                  </div>
                  {generatedTrackingCode && onTrackOrderCode && (
                    <button
                      type="button"
                      onClick={() => onTrackOrderCode(generatedTrackingCode)}
                      className="w-full py-2 px-3 rounded-lg bg-[#00838B] text-white font-bold text-xs hover:bg-[#006B72] transition-colors"
                    >
                      {isAr
                        ? `تتبع حالة الطلبية الآن (${generatedTrackingCode}) ←`
                        : `Track Shipment Status Now (${generatedTrackingCode}) →`}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom Summary & Checkout Actions */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E6E1D6] space-y-3">
            {orderMode === 'wholesale' ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#78716C]">
                  <span>
                    {isAr ? 'القيمة قبل الخصم (تجزئة)' : 'Retail Reference Value'}
                  </span>
                  <span className="font-mono-tabular line-through">
                    ${totals.estimatedRetailTotal} USD
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#00838B]">
                  <span>
                    {isAr
                      ? `خصم الجملة للتجار (${totals.estimatedWholesaleDiscountPercent}%)`
                      : `B2B Dealer Discount (${totals.estimatedWholesaleDiscountPercent}%)`}
                  </span>
                  <span className="font-mono-tabular">
                    -$
                    {Number(
                      (
                        totals.estimatedRetailTotal -
                        totals.estimatedWholesaleTotal
                      ).toFixed(2)
                    )}{' '}
                    USD
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm pt-1 border-t border-[#F3F1EC]">
                  <span className="font-bold text-[#18181B]">
                    {isAr ? 'صافي فاتورة الجملة للتاجر' : 'Net B2B Wholesale Total'}
                  </span>
                  <span className="text-xl font-bold font-mono-tabular text-[#00838B]">
                    ${totals.estimatedWholesaleTotal} USD
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#57534E]">
                  {isAr ? 'الإجمالي المعتمد' : 'Total Amount'}
                </span>
                <span className="text-xl font-bold font-mono-tabular text-[#18181B]">
                  ${totals.estimatedRetailTotal} USD
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleConfirmOrderAndTrack}
                className="py-3 px-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] font-bold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {isAr
                    ? 'اعتماد الطلب وإرساله عبر واتساب'
                    : 'Confirm & Send via WhatsApp'}
                </span>
              </a>

              <button
                type="button"
                onClick={onClearCart}
                className="py-3 px-4 rounded-xl bg-[#FAF9F5] text-[#57534E] hover:text-[#991B1B] border border-[#E6E1D6] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isAr ? 'إفراغ السلة' : 'Clear Bag'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
