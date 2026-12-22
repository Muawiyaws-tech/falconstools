import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Award,
  Check,
  Clock,
  FileCheck2,
  MapPin,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import {
  BranchInfo,
  Language,
  Product,
  TrackedOrder,
  TrackingStageIndex,
} from '../types/catalog';
import { ProductIllustration } from './ProductIllustration';
import { InteractiveBranchesMap } from './InteractiveBranchesMap';

interface ProductTrackingPageProps {
  trackedOrders: TrackedOrder[];
  products: Product[];
  branches: BranchInfo[];
  lang: Language;
  initialTrackingCode?: string;
  onOpenProductDetail: (product: Product) => void;
}

type TrackingMode = 'shipment' | 'authenticity';

const TRACKING_STAGES: {
  stage: TrackingStageIndex;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}[] = [
  {
    stage: 1,
    titleAr: 'توثيق واستلام الطلب',
    titleEn: 'Order Confirmed & Logged',
    descAr: 'تم تسجيل الطلب في النظام المركزي لشركة دُسُر وتخصيص القطع المطلوبة.',
    descEn: 'Order logged in Dussur central dispatch and hardware allocated.',
  },
  {
    stage: 2,
    titleAr: 'الفحص الهندسي وتوثيق الكفالة',
    titleEn: 'Engineering QC & Warranty Seal',
    descAr: 'اختبار الأداء الكهربائي والميكانيكي وإصدار شهادة الكفالة الذهبية لكل قطعة.',
    descEn: 'Electrical & mechanical testing completed with 12-month warranty registration.',
  },
  {
    stage: 3,
    titleAr: 'التجهيز والتغليف في المستودع',
    titleEn: 'Warehouse Armored Packaging',
    descAr: 'تجهيز وتغليف المعدات في مستودع الفرع المختار استعداداً للانطلاق.',
    descEn: 'Secure packaging at the regional branch hub for safe transport.',
  },
  {
    stage: 4,
    titleAr: 'قيد الشحن والتوريد اللوجستي',
    titleEn: 'In Transit to Destination',
    descAr: 'الشحنة في طريقها إلى عنوان العميل أو الورشة مع فريق التوصيل المعتمد.',
    descEn: 'Shipment dispatched with our logistics fleet to your destination.',
  },
  {
    stage: 5,
    titleAr: 'تم التسليم وتفعيل الكفالة',
    titleEn: 'Delivered & Warranty Active',
    descAr: 'تم تسليم المعدات بنجاح وبدء سريان الكفالة الذهبية المعتمدة.',
    descEn: 'Hardware delivered and official warranty coverage is active.',
  },
];

export const ProductTrackingPage: React.FC<ProductTrackingPageProps> = ({
  trackedOrders,
  products,
  branches,
  lang,
  initialTrackingCode,
  onOpenProductDetail,
}) => {
  const isAr = lang === 'ar';
  const [mode, setMode] = useState<TrackingMode>('shipment');

  // Shipment tracking state
  const [shipmentQuery, setShipmentQuery] = useState(
    initialTrackingCode || trackedOrders[0]?.trackingCode || 'DSR-2026-1042'
  );

  // Product authenticity & warranty check state
  const [serialQuery, setSerialQuery] = useState('MIG-271');

  const matchedOrder = useMemo(() => {
    const q = shipmentQuery.trim().toUpperCase();
    if (!q) return trackedOrders[0] || null;
    return (
      trackedOrders.find(
        (o) =>
          o.trackingCode.toUpperCase() === q ||
          o.trackingCode.toUpperCase().includes(q) ||
          o.customerPhone.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) ||
          o.customerName.toUpperCase().includes(q)
      ) || null
    );
  }, [shipmentQuery, trackedOrders]);

  const matchedProduct = useMemo(() => {
    const q = serialQuery.trim().toUpperCase();
    if (!q) return products[0] || null;
    return (
      products.find(
        (p) =>
          p.modelCode.toUpperCase() === q ||
          p.modelCode.toUpperCase().includes(q) ||
          p.nameAr.includes(serialQuery.trim()) ||
          p.nameEn.toUpperCase().includes(q)
      ) || null
    );
  }, [serialQuery, products]);

  const dispatchBranch = useMemo(() => {
    if (!matchedOrder) return branches[0];
    return (
      branches.find((b) => b.id === matchedOrder.branchId) || branches[0]
    );
  }, [matchedOrder, branches]);

  const sampleSerialCodes = ['MIG-271', 'CUT-121', 'OK-SDS31', 'OK-HT964', 'FL-IW596'];

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-12 lg:px-16 py-16 sm:py-24">
      {/* Editorial Header with Generous Whitespace */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-3xl mb-14"
      >
        <p className="text-xs font-mono-tabular tracking-widest text-[#00838B] font-semibold mb-3">
          {isAr
            ? 'منظومة التتبع والتحقق الهندسي · DUSSUR TRACKING & WARRANTY'
            : 'DUSSUR LOGISTICS TRACKING & AUTHENTICITY VERIFICATION'}
        </p>
        <h1
          className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#18181B] tracking-tight leading-[1.18] mb-5"
          style={{ textWrap: 'balance' }}
        >
          {isAr
            ? 'تتبع الشحنات والطلبيات وفحص أصالة وكفالة المعدات'
            : 'Track Your Hardware Shipments & Verify Official Warranty'}
        </h1>
        <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
          {isAr
            ? 'تابع مسار طلبيتك اللوجستية من فروع سرمدا وحلب وطرطوس لحظة بلحظة، أو تحقق من أصالة وسريان الكفالة الذهبية لمعدات Falcons Tools و OKHR Tools عبر رمز الموديل.'
            : 'Monitor your order dispatch status across Sarmada, Aleppo, and Tartus in real time, or verify genuine Falcons Tools & OKHR Tools warranty coverage by model code.'}
        </p>
      </motion.div>

      {/* Mode Switcher Tabs (Shipment Tracking vs Product Authenticity) */}
      <div
        className="inline-flex flex-wrap items-center gap-2 p-1.5 bg-[#EFECE4] rounded-2xl mb-12"
        role="tablist"
        aria-label={isAr ? 'نوع التتبع' : 'Tracking Mode'}
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'shipment'}
          onClick={() => setMode('shipment')}
          className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all whitespace-nowrap shrink-0 ${
            mode === 'shipment'
              ? 'bg-[#18181B] text-[#FAF9F5] shadow-sm'
              : 'text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <Truck className="w-4 h-4 text-[#00838B]" />
          <span>
            {isAr
              ? 'تتبع حالة الطلب والشحنة اللوجستية'
              : 'Track Order & Shipment Status'}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'authenticity'}
          onClick={() => setMode('authenticity')}
          className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2.5 transition-all whitespace-nowrap shrink-0 ${
            mode === 'authenticity'
              ? 'bg-[#18181B] text-[#FAF9F5] shadow-sm'
              : 'text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#00838B]" />
          <span>
            {isAr
              ? 'فحص أصالة المنتج وشهادة الكفالة'
              : 'Product Authenticity & Warranty Check'}
          </span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'shipment' ? (
          <motion.div
            key="shipment-mode"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-10"
          >
            {/* Search & Quick Reference Numbers */}
            <div className="bg-white border border-[#E6E1D6] rounded-2xl p-7 sm:p-9">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7">
                  <label
                    htmlFor="tracking-code-input"
                    className="block text-xs font-bold text-[#18181B] mb-2.5"
                  >
                    {isAr
                      ? 'أدخل رقم تتبع الطلبية (أو رقم الهاتف المسجل):'
                      : 'Enter Order Tracking Code (or Registered Phone Number):'}
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#00838B] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
                    <input
                      id="tracking-code-input"
                      type="search"
                      value={shipmentQuery}
                      onChange={(e) => setShipmentQuery(e.target.value)}
                      placeholder="DSR-2026-1042"
                      className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl ps-11 pe-4 py-3.5 text-sm font-mono-tabular font-bold text-[#18181B] focus:outline-none focus:border-[#00838B] transition-colors"
                    />
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <span className="block text-xs text-[#78716C] mb-2.5">
                    {isAr
                      ? 'أرقام شحنات نشطة للتجربة الفورية:'
                      : 'Active Tracking Codes for Instant Preview:'}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {trackedOrders.map((ord) => {
                      const isSelected =
                        matchedOrder?.trackingCode === ord.trackingCode;
                      return (
                        <button
                          key={ord.id}
                          type="button"
                          onClick={() => setShipmentQuery(ord.trackingCode)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-mono-tabular font-bold transition-all whitespace-nowrap shrink-0 ${
                            isSelected
                              ? 'bg-[#00838B] text-white'
                              : 'bg-[#FAF9F5] text-[#57534E] border border-[#E6E1D6] hover:border-[#00838B] hover:text-[#18181B]'
                          }`}
                        >
                          {ord.trackingCode}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Shipment route on the logistics map */}
            {matchedOrder && (() => {
              const dest = /aleppo/i.test(matchedOrder.destinationEn)
                ? 'aleppo'
                : /tartus/i.test(matchedOrder.destinationEn)
                ? 'tartus'
                : 'sarmada';
              const fromBranch = branches.find((b) => b.id === 'sarmada') || branches[0];
              return (
                <div className="mb-8">
                  <InteractiveBranchesMap
                    mapOnly
                    branches={branches}
                    selectedBranch={fromBranch}
                    lang={lang}
                    onSelectBranch={() => undefined}
                    route={{
                      fromId: 'sarmada', // every shipment dispatches from the Sarmada HQ
                      toId: dest,
                      progress: matchedOrder.currentStage / 5,
                    }}
                  />
                </div>
              );
            })()}

            {/* Matched Order Timeline & Details */}
            {!matchedOrder ? (
              <div className="bg-white border border-[#E6E1D6] rounded-2xl p-14 text-center">
                <Package className="w-10 h-10 text-[#00838B] mx-auto mb-3 opacity-80" />
                <h2 className="text-lg font-bold text-[#18181B] mb-2">
                  {isAr
                    ? 'لم يتم العثور على شحنة مطابقة لهذا الرقم'
                    : 'No shipment found matching this code'}
                </h2>
                <p className="text-xs text-[#78716C] mb-6 max-w-md mx-auto">
                  {isAr
                    ? 'تأكد من كتابة رقم التتبع بشكل صحيح (مثال: DSR-2026-1042) أو اختر إحدى الشحنات النشطة أعلاه.'
                    : 'Please verify your tracking code (e.g., DSR-2026-1042) or select an active shipment above.'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setShipmentQuery(
                      trackedOrders[0]?.trackingCode || 'DSR-2026-1042'
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#18181B] text-[#FAF9F5] text-xs font-bold"
                >
                  {isAr ? 'عرض الشحنة النموذجية' : 'Show Sample Shipment'}
                </button>
              </div>
            ) : (
              <motion.div
                key={matchedOrder.trackingCode}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="bg-white border border-[#E6E1D6] rounded-2xl overflow-hidden"
              >
                {/* Top Summary Banner */}
                <div className="p-7 sm:p-9 bg-[#18181B] text-[#FAF9F5] border-b border-[#00838B]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tabular text-[#00838B]">
                      <span className="font-bold">
                        {matchedOrder.trackingCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {matchedOrder.orderMode === 'wholesale'
                          ? isAr
                            ? 'توريد جملة للتجار (B2B)'
                            : 'B2B Wholesale Shipment'
                          : isAr
                            ? 'طلبية تجزئة معتمدة'
                            : 'Certified Retail Order'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{matchedOrder.createdAt}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#FAF9F5]">
                      {matchedOrder.customerName}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#D6CEBF]">
                      {isAr
                        ? matchedOrder.estimatedDeliveryAr
                        : matchedOrder.estimatedDeliveryEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    <div className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-end">
                      <span className="text-[11px] text-[#D6CEBF] block">
                        {isAr ? 'إجمالي قيمة الشحنة' : 'Total Shipment Value'}
                      </span>
                      <span className="text-xl font-bold font-mono-tabular text-[#00838B]">
                        ${matchedOrder.totalAmount} USD
                      </span>
                    </div>
                  </div>
                </div>

                {/* 5-Stage Animated Progress Stepper */}
                <div className="p-7 sm:p-10 border-b border-[#EFECE6] bg-[#FAF9F5]/60">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-sm font-bold text-[#18181B]">
                      {isAr
                        ? 'مراحل التجهيز والتتبع اللوجستي المباشر'
                        : 'Live 5-Stage Fulfillment & Logistics Timeline'}
                    </h3>
                    <span className="text-xs font-mono-tabular font-bold text-[#00838B]">
                      {isAr
                        ? `المرحلة ${matchedOrder.currentStage} من 5`
                        : `Stage ${matchedOrder.currentStage} of 5`}
                    </span>
                  </div>

                  {/* Animated Horizontal Progress Bar */}
                  <div className="w-full h-2 bg-[#E6E1D6] rounded-full overflow-hidden mb-10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(matchedOrder.currentStage / 5) * 100}%`,
                      }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full bg-[#00838B] rounded-full"
                    />
                  </div>

                  {/* 5 Stage Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
                    {TRACKING_STAGES.map((st) => {
                      const isCompleted =
                        st.stage <= matchedOrder.currentStage;
                      const isCurrent =
                        st.stage === matchedOrder.currentStage;

                      return (
                        <motion.div
                          key={st.stage}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: st.stage * 0.06 }}
                          className={`p-5 rounded-xl border transition-all flex flex-col justify-between ${
                            isCurrent
                              ? 'bg-[#18181B] text-[#FAF9F5] border-[#00838B] shadow-md'
                              : isCompleted
                                ? 'bg-white text-[#18181B] border-[#00838B]/60'
                                : 'bg-white/60 text-[#78716C] border-[#E6E1D6]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-mono-tabular font-bold text-[#00838B]">
                                0{st.stage}
                              </span>
                              {isCompleted ? (
                                <Check className="w-4 h-4 text-[#00838B]" />
                              ) : (
                                <Clock className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <h4 className="text-xs font-bold mb-1.5 leading-snug">
                              {isAr ? st.titleAr : st.titleEn}
                            </h4>
                            <p
                              className={`text-[11px] leading-relaxed ${
                                isCurrent
                                  ? 'text-[#D6CEBF]'
                                  : 'text-[#78716C]'
                              }`}
                            >
                              {isAr ? st.descAr : st.descEn}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Shipment Items & Branch Logistics Details */}
                <div className="p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
                  {/* Left/Right: Shipped Items & Warranty Serials */}
                  <div className="lg:col-span-7 space-y-4">
                    <h3 className="text-sm font-bold text-[#18181B] mb-3">
                      {isAr
                        ? `المعدات المضمنة في الشحنة وشهادات الضمان (${matchedOrder.items.length})`
                        : `Included Hardware & Warranty Certificates (${matchedOrder.items.length})`}
                    </h3>

                    <div className="space-y-3">
                      {matchedOrder.items.map((item, idx) => {
                        const catalogProd = products.find(
                          (p) =>
                            p.modelCode.toUpperCase() ===
                            item.modelCode.toUpperCase()
                        );
                        return (
                          <div
                            key={`${item.modelCode}-${idx}`}
                            className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E6E1D6] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-xs font-mono-tabular">
                                <span className="font-bold text-[#00838B]">
                                  {item.brand} · {item.modelCode}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#57534E]">
                                  {isAr
                                    ? `كود الكفالة: ${item.warrantyCode}`
                                    : `Warranty ID: ${item.warrantyCode}`}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-[#18181B]">
                                {isAr ? item.nameAr : item.nameEn}
                              </h4>
                            </div>

                            <div className="flex items-center gap-4 shrink-0">
                              <div className="text-end font-mono-tabular">
                                <span className="text-xs text-[#78716C] block">
                                  {item.quantity} × ${item.unitPrice}
                                </span>
                                <span className="text-sm font-bold text-[#18181B]">
                                  ${item.quantity * item.unitPrice} USD
                                </span>
                              </div>
                              {catalogProd && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenProductDetail(catalogProd)
                                  }
                                  className="px-3 py-2 rounded-lg bg-white border border-[#D6CEBF] hover:border-[#18181B] text-xs font-semibold text-[#18181B] transition-colors whitespace-nowrap"
                                >
                                  {isAr ? 'مواصفات المعدة' : 'View Tool'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dispatch Branch & Logistics Desk */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-2xl p-6 space-y-4">
                      <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#00838B] font-semibold">
                        <MapPin className="w-4 h-4 text-[#00838B]" />
                        <span>
                          {isAr
                            ? 'بيانات مركز التجهيز والوجهة'
                            : 'Fulfillment Hub & Destination'}
                        </span>
                      </div>

                      <div className="space-y-3 text-xs">
                        <div className="flex justify-between py-2 border-b border-[#E6E1D6]">
                          <span className="text-[#78716C]">
                            {isAr ? 'فرع الانطلاق:' : 'Dispatch Branch:'}
                          </span>
                          <span className="font-bold text-[#18181B]">
                            {isAr
                              ? matchedOrder.branchNameAr
                              : matchedOrder.branchNameEn}
                          </span>
                        </div>

                        <div className="flex justify-between py-2 border-b border-[#E6E1D6]">
                          <span className="text-[#78716C]">
                            {isAr ? 'وجهة التسليم:' : 'Delivery Address:'}
                          </span>
                          <span className="font-bold text-[#18181B]">
                            {isAr
                              ? matchedOrder.destinationAr
                              : matchedOrder.destinationEn}
                          </span>
                        </div>

                        <div className="flex justify-between py-2 border-b border-[#E6E1D6]">
                          <span className="text-[#78716C]">
                            {isAr ? 'هاتف العميل:' : 'Customer Phone:'}
                          </span>
                          <span
                            className="font-mono-tabular font-semibold text-[#18181B]"
                            dir="ltr"
                          >
                            {matchedOrder.customerPhone}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-[#57534E] leading-relaxed pt-1">
                        {isAr ? matchedOrder.notesAr : matchedOrder.notesEn}
                      </p>

                      {dispatchBranch && (
                        <a
                          href={`https://wa.me/${dispatchBranch.whatsapp}?text=${encodeURIComponent(
                            isAr
                              ? `مرحباً شركة دُسُر، أود الاستفسار عن حالة الشحنة رقم ${matchedOrder.trackingCode}`
                              : `Hello Dussur Store, inquiring about shipment ${matchedOrder.trackingCode}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-3 px-4 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                        >
                          <MessageCircle className="w-4 h-4 text-[#00838B]" />
                          <span>
                            {isAr
                              ? 'تواصل مع مكتب شحن الفرع عبر واتساب'
                              : 'Contact Branch Dispatch on WhatsApp'}
                          </span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        ) : (
          /* MODE 2: PRODUCT SERIAL / MODEL AUTHENTICITY & GOLD WARRANTY CHECK */
          <motion.div
            key="authenticity-mode"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-10"
          >
            {/* Model / Serial Lookup Box */}
            <div className="bg-white border border-[#E6E1D6] rounded-2xl p-7 sm:p-9">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7">
                  <label
                    htmlFor="serial-model-input"
                    className="block text-xs font-bold text-[#18181B] mb-2.5"
                  >
                    {isAr
                      ? 'أدخل رمز الموديل أو الرقم التسلسلي للمعدة (FALCONS / OKHR):'
                      : 'Enter Hardware Model Code or Serial Number:'}
                  </label>
                  <div className="relative">
                    <Wrench className="w-4 h-4 text-[#00838B] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
                    <input
                      id="serial-model-input"
                      type="search"
                      value={serialQuery}
                      onChange={(e) => setSerialQuery(e.target.value)}
                      placeholder="MIG-271"
                      className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl ps-11 pe-4 py-3.5 text-sm font-mono-tabular font-bold text-[#18181B] focus:outline-none focus:border-[#00838B]"
                    />
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <span className="block text-xs text-[#78716C] mb-2.5">
                    {isAr
                      ? 'موديلات معتمدة للفحص السريع:'
                      : 'Popular Models for Quick Verification:'}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {sampleSerialCodes.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSerialQuery(code)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-mono-tabular font-bold transition-all whitespace-nowrap shrink-0 ${
                          matchedProduct?.modelCode === code
                            ? 'bg-[#00838B] text-white'
                            : 'bg-[#FAF9F5] text-[#57534E] border border-[#E6E1D6] hover:border-[#00838B]'
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {matchedProduct && (
              <motion.div
                key={matchedProduct.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="bg-white border border-[#00838B] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Studio Image Showcase */}
                <div className="lg:col-span-5 bg-[#F3F1EC] border-b lg:border-b-0 lg:border-e border-[#E6E1D6] min-h-[320px] flex flex-col justify-between">
                  <div className="px-6 py-4 bg-white border-b border-[#EFECE6] flex items-center justify-between text-xs font-mono-tabular">
                    <span className="font-bold text-[#15803D] flex items-center gap-1.5">
                      <FileCheck2 className="w-4 h-4" />
                      <span>
                        {isAr ? 'منتج أصلي معتمد 100%' : '100% Genuine Certified'}
                      </span>
                    </span>
                    <span className="font-bold text-[#18181B]">
                      {matchedProduct.brand} · {matchedProduct.modelCode}
                    </span>
                  </div>

                  <div className="h-72 w-full">
                    <ProductIllustration
                      type={matchedProduct.illustrationType}
                      brand={matchedProduct.brand}
                      modelCode={matchedProduct.modelCode}
                      customImageUrl={matchedProduct.customImageUrl}
                    />
                  </div>
                </div>

                {/* Official Gold Warranty Certificate Details */}
                <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono-tabular uppercase tracking-wider text-[#00838B] font-bold">
                        {isAr
                          ? 'شهادة الأصالة والضمان الذهبي · شركة دُسُر التجارية'
                          : 'OFFICIAL AUTHENTICITY & GOLD WARRANTY CERTIFICATE'}
                      </span>
                      <Award className="w-6 h-6 text-[#00838B]" />
                    </div>

                    <h2 className="text-2xl font-bold text-[#18181B]">
                      {isAr ? matchedProduct.nameAr : matchedProduct.nameEn}
                    </h2>

                    <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                      {isAr
                        ? matchedProduct.descriptionAr
                        : matchedProduct.descriptionEn}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3">
                      <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E6E1D6]">
                        <span className="text-[11px] text-[#78716C] block mb-1">
                          {isAr ? 'حالة الوكالة والأصالة' : 'Authenticity Status'}
                        </span>
                        <span className="text-xs font-bold text-[#15803D]">
                          {isAr
                            ? 'أصلي · وكالة دُسُر الحصرية'
                            : 'Verified Official Import'}
                        </span>
                      </div>

                      <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E6E1D6]">
                        <span className="text-[11px] text-[#78716C] block mb-1">
                          {isAr ? 'مدة الكفالة المعتمدة' : 'Warranty Coverage'}
                        </span>
                        <span className="text-xs font-bold text-[#18181B]">
                          {isAr
                            ? `${matchedProduct.warrantyMonths || 12} شهراً (كفالة ذهبية)`
                            : `${matchedProduct.warrantyMonths || 12} Months Gold`}
                        </span>
                      </div>

                      <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E6E1D6]">
                        <span className="text-[11px] text-[#78716C] block mb-1">
                          {isAr ? 'مراكز الصيانة المعتمدة' : 'Service Centers'}
                        </span>
                        <span className="text-xs font-bold text-[#18181B]">
                          {isAr ? 'سرمدا · حلب · طرطوس' : 'Sarmada · Aleppo · Tartus'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#EFECE6] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-[11px] text-[#78716C] block">
                        {isAr ? 'السعر الرسمي المعتمد' : 'Official Retail Price'}
                      </span>
                      <span className="text-xl font-bold font-mono-tabular text-[#18181B]">
                        ${matchedProduct.retailPrice} USD
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProductDetail(matchedProduct)}
                      className="px-6 py-3 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold flex items-center gap-2 transition-colors"
                    >
                      <span>
                        {isAr
                          ? 'استعراض البطاقة الهندسية الكاملة والطلب'
                          : 'Inspect Full Specs & Order'}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[#00838B]" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
