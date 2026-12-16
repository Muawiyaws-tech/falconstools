import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BarChart3,
  Building2,
  FolderOpen,
  MapPin,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { BranchInfo, Language, Product } from '../types/catalog';

interface AdminAnalyticsChartsProps {
  products: Product[];
  branches: BranchInfo[];
  lang: Language;
}

type PeriodFilter = '3m' | '6m' | '12m';

export const AdminAnalyticsCharts: React.FC<AdminAnalyticsChartsProps> = ({
  products,
  branches,
  lang,
}) => {
  const isAr = lang === 'ar';
  const [period, setPeriod] = useState<PeriodFilter>('6m');

  // 1. Sales Statistics Data (Retail vs Wholesale B2B over the past 12 months)
  const fullSalesTimeline = useMemo(
    () => [
      {
        monthAr: 'نوفمبر',
        monthEn: 'Nov',
        retailSales: 14200,
        wholesaleSales: 38500,
        ordersCount: 164,
      },
      {
        monthAr: 'ديسمبر',
        monthEn: 'Dec',
        retailSales: 15800,
        wholesaleSales: 42100,
        ordersCount: 182,
      },
      {
        monthAr: 'يناير',
        monthEn: 'Jan',
        retailSales: 13900,
        wholesaleSales: 39400,
        ordersCount: 159,
      },
      {
        monthAr: 'فبراير',
        monthEn: 'Feb',
        retailSales: 16400,
        wholesaleSales: 45800,
        ordersCount: 196,
      },
      {
        monthAr: 'مارس',
        monthEn: 'Mar',
        retailSales: 18200,
        wholesaleSales: 51200,
        ordersCount: 218,
      },
      {
        monthAr: 'أبريل',
        monthEn: 'Apr',
        retailSales: 19500,
        wholesaleSales: 54600,
        ordersCount: 235,
      },
      {
        monthAr: 'مايو',
        monthEn: 'May',
        retailSales: 21100,
        wholesaleSales: 58900,
        ordersCount: 249,
      },
      {
        monthAr: 'يونيو',
        monthEn: 'Jun',
        retailSales: 22800,
        wholesaleSales: 63400,
        ordersCount: 271,
      },
      {
        monthAr: 'يوليو',
        monthEn: 'Jul',
        retailSales: 24300,
        wholesaleSales: 67200,
        ordersCount: 288,
      },
      {
        monthAr: 'أغسطس',
        monthEn: 'Aug',
        retailSales: 25900,
        wholesaleSales: 71500,
        ordersCount: 304,
      },
      {
        monthAr: 'سبتمبر',
        monthEn: 'Sep',
        retailSales: 27400,
        wholesaleSales: 76800,
        ordersCount: 326,
      },
      {
        monthAr: 'أكتوبر',
        monthEn: 'Oct',
        retailSales: 29800,
        wholesaleSales: 82400,
        ordersCount: 352,
      },
    ],
    []
  );

  const filteredSalesData = useMemo(() => {
    const count = period === '3m' ? 3 : period === '6m' ? 6 : 12;
    return fullSalesTimeline.slice(-count).map((item) => ({
      ...item,
      name: isAr ? item.monthAr : item.monthEn,
      total: item.retailSales + item.wholesaleSales,
    }));
  }, [fullSalesTimeline, period, isAr]);

  // 2. Top Requested Products Data (derived from actual catalog models)
  const topRequestedProducts = useMemo(
    () => [
      {
        model: 'MIG 271',
        nameAr: 'ماكينة لحام ميج MIG 271',
        nameEn: 'MIG 271 Welder',
        orders: 148,
        revenue: 33300,
        brand: 'FALCONS',
      },
      {
        model: 'SDS اوخر',
        nameAr: 'مثقب وتكسير SDS اوخر',
        nameEn: 'OKHR SDS Hammer',
        orders: 136,
        revenue: 11968,
        brand: 'OKHR',
      },
      {
        model: 'MMA 400 F',
        nameAr: 'ماكينة لحام MMA 400 F',
        nameEn: 'MMA 400 F Inverter',
        orders: 124,
        revenue: 21700,
        brand: 'FALCONS',
      },
      {
        model: 'فرد شد عذق',
        nameAr: 'فرد شد عذق لاسلكي 21V',
        nameEn: '21V Impact Wrench',
        orders: 119,
        revenue: 11424,
        brand: 'FALCONS',
      },
      {
        model: 'جلخ بطارية',
        nameAr: 'صاروخ جلخ بطارية 21V',
        nameEn: '21V Cordless Grinder',
        orders: 112,
        revenue: 8736,
        brand: 'FALCONS',
      },
      {
        model: 'Cut 121',
        nameAr: 'ماكينة قص بلازما Cut 121',
        nameEn: 'Cut 121 Plasma',
        orders: 94,
        revenue: 23030,
        brand: 'FALCONS',
      },
      {
        model: 'صندوق كروم',
        nameAr: 'صندوق عدة كروم متكامل',
        nameEn: 'Chrome Tool Chest',
        orders: 89,
        revenue: 8188,
        brand: 'OKHR',
      },
      {
        model: 'مغسلة طويلي',
        nameAr: 'مغسلة ضغط عالي اوخر طويلي',
        nameEn: 'OKHR Long Pressure Washer',
        orders: 82,
        revenue: 12136,
        brand: 'OKHR',
      },
    ],
    []
  );

  // 3. Branch Activity Data (Sarmada HQ, Aleppo Al-Khandaq, Tartus Al-Khreibat)
  const branchActivityData = useMemo(() => {
    const multiplier = period === '3m' ? 0.55 : period === '6m' ? 1 : 1.85;
    return [
      {
        id: 'sarmada',
        branchName: isAr ? 'سرمدا (المقر الرئيسي)' : 'Sarmada (HQ)',
        wholesaleOrders: Math.round(420 * multiplier),
        retailOrders: Math.round(310 * multiplier),
        revenue: Math.round(198000 * multiplier),
        share: 46,
        color: '#00838B',
      },
      {
        id: 'aleppo',
        branchName: isAr ? 'حلب (جادة الخندق)' : 'Aleppo (Al-Khandaq)',
        wholesaleOrders: Math.round(365 * multiplier),
        retailOrders: Math.round(275 * multiplier),
        revenue: Math.round(154000 * multiplier),
        share: 35,
        color: '#18181B',
      },
      {
        id: 'tartus',
        branchName: isAr ? 'طرطوس (الخريبات)' : 'Tartus (Al-Khreibat)',
        wholesaleOrders: Math.round(195 * multiplier),
        retailOrders: Math.round(180 * multiplier),
        revenue: Math.round(82000 * multiplier),
        share: 19,
        color: '#78716C',
      },
    ];
  }, [period, isAr]);

  const summaryStats = useMemo(() => {
    const totalRev = filteredSalesData.reduce((acc, m) => acc + m.total, 0);
    const totalWholesale = filteredSalesData.reduce(
      (acc, m) => acc + m.wholesaleSales,
      0
    );
    const totalOrders = filteredSalesData.reduce(
      (acc, m) => acc + m.ordersCount,
      0
    );
    const wholesaleRatio =
      totalRev > 0 ? Math.round((totalWholesale / totalRev) * 100) : 73;
    const driveFoldersCount = products.filter(
      (p) => p.driveFolderId || p.driveFileId
    ).length;

    return {
      totalRev,
      totalOrders,
      wholesaleRatio,
      driveFoldersCount,
    };
  }, [filteredSalesData, products]);

  return (
    <div className="space-y-8" aria-label={isAr ? 'لوحة الإحصائيات' : 'Analytics'}>
      {/* Top Filter Bar & Executive Summary Header */}
      <div className="bg-white border border-[#E6E1D6] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono-tabular uppercase tracking-widest text-[#00838B] font-semibold block mb-1">
            {isAr
              ? 'مركز التحليلات التنفيذية · RECHARTS EXECUTIVE BI'
              : 'RECHARTS EXECUTIVE BUSINESS INTELLIGENCE'}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#18181B]">
            {isAr
              ? 'إحصائيات المبيعات، المنتجات الأكثر طلبًا، ونشاط الفروع'
              : 'Sales Performance, Top Requested Tools & Branch Activity'}
          </h2>
          <p className="text-xs text-[#57534E] mt-1">
            {isAr
              ? `مؤشرات الأداء المالي واللوجستي لشركة دُسُر التجارية (${branches.length} فروع معتمدة · ${products.length} منتجاً مفصولاً في الكتالوج)`
              : `Financial and fulfillment analytics across ${branches.length} branches and ${products.length} catalog products`}
          </p>
        </div>

        {/* Period Filter */}
        <div
          className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-xl self-start lg:self-auto"
          role="group"
          aria-label={isAr ? 'الفترة الزمنية' : 'Time Period'}
        >
          <button
            type="button"
            onClick={() => setPeriod('3m')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
              period === '3m'
                ? 'bg-[#18181B] text-[#FAF9F5]'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            {isAr ? 'آخر 3 أشهر' : 'Last 3 Months'}
          </button>
          <button
            type="button"
            onClick={() => setPeriod('6m')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
              period === '6m'
                ? 'bg-[#18181B] text-[#FAF9F5]'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            {isAr ? 'آخر 6 أشهر' : 'Last 6 Months'}
          </button>
          <button
            type="button"
            onClick={() => setPeriod('12m')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
              period === '12m'
                ? 'bg-[#18181B] text-[#FAF9F5]'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            {isAr ? 'العام الكامل (12 شهراً)' : 'Full Year (12M)'}
          </button>
        </div>
      </div>

      {/* 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E6E1D6] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#78716C] mb-2">
            <span>
              {isAr
                ? 'إجمالي المبيعات للفترة'
                : 'Total Revenue (Selected Period)'}
            </span>
            <TrendingUp className="w-4 h-4 text-[#00838B]" />
          </div>
          <span className="text-2xl font-bold font-mono-tabular text-[#18181B] block">
            ${summaryStats.totalRev.toLocaleString()} USD
          </span>
          <span className="text-[11px] font-semibold text-[#15803D] mt-1 block">
            {isAr
              ? '+18.4% نمو مقارنة بالفترة السابقة'
              : '+18.4% growth vs previous period'}
          </span>
        </div>

        <div className="bg-white border border-[#E6E1D6] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#78716C] mb-2">
            <span>
              {isAr ? 'إجمالي الطلبات المنفذة' : 'Completed Orders'}
            </span>
            <ShoppingBag className="w-4 h-4 text-[#00838B]" />
          </div>
          <span className="text-2xl font-bold font-mono-tabular text-[#18181B] block">
            {summaryStats.totalOrders.toLocaleString()}{' '}
            {isAr ? 'طلبية' : 'Orders'}
          </span>
          <span className="text-[11px] text-[#57534E] mt-1 block">
            {isAr
              ? 'توزيع مباشر عبر سرمدا وحلب وطرطوس'
              : 'Direct dispatch via Sarmada, Aleppo & Tartus'}
          </span>
        </div>

        <div className="bg-white border border-[#E6E1D6] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#78716C] mb-2">
            <span>
              {isAr ? 'حصة مبيعات الجملة للتجار (B2B)' : 'B2B Wholesale Share'}
            </span>
            <Building2 className="w-4 h-4 text-[#00838B]" />
          </div>
          <span className="text-2xl font-bold font-mono-tabular text-[#00838B] block">
            {summaryStats.wholesaleRatio}%
          </span>
          <span className="text-[11px] text-[#57534E] mt-1 block">
            {isAr
              ? `مقابل ${100 - summaryStats.wholesaleRatio}% مبيعات صالات التجزئة`
              : `vs ${100 - summaryStats.wholesaleRatio}% Showroom Retail`}
          </span>
        </div>

        <div className="bg-white border border-[#E6E1D6] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#78716C] mb-2">
            <span>
              {isAr
                ? 'مجلدات منتجات Google Drive المرفوعة'
                : 'Separated Drive Product Folders'}
            </span>
            <FolderOpen className="w-4 h-4 text-[#00838B]" />
          </div>
          <span className="text-2xl font-bold font-mono-tabular text-[#18181B] block">
            {summaryStats.driveFoldersCount} / {products.length}
          </span>
          <span className="text-[11px] font-semibold text-[#00838B] mt-1 block">
            {isAr
              ? 'مفصولة بالكامل بصور الاستوديو الأصلية'
              : '100% separated with studio PNG galleries'}
          </span>
        </div>
      </div>

      {/* CHART 1: Monthly Sales Revenue Trend (AreaChart - Retail vs Wholesale B2B) */}
      <div className="bg-white border border-[#E6E1D6] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="text-base font-bold text-[#18181B] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#00838B]" />
              <span>
                {isAr
                  ? '1. إحصائيات المبيعات الشهرية (مبيعات الجملة B2B مقابل التجزئة بالدولار)'
                  : '1. Monthly Sales Revenue Trend (B2B Wholesale vs Retail in USD)'}
              </span>
            </h3>
            <p className="text-xs text-[#78716C] mt-0.5">
              {isAr
                ? 'تحليل تطور إيرادات علامتي Falcons Tools و OKHR Tools خلال الفترة المختارة'
                : 'Revenue progression across Falcons Tools and OKHR Tools product lines'}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono-tabular">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#00838B] inline-block" />
              <span>{isAr ? 'مبيعات الجملة B2B' : 'Wholesale B2B'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#18181B] inline-block" />
              <span>{isAr ? 'مبيعات التجزئة' : 'Retail Sales'}</span>
            </span>
          </div>
        </div>

        <div className="h-80 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={filteredSalesData}
              margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
            >
              <defs>
                <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00838B" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#00838B" stopOpacity={0.04} />
                </linearGradient>
                <linearGradient id="onyxGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#18181B" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#18181B" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" />
              <XAxis
                dataKey="name"
                tick={{ fill: '#57534E', fontSize: 12 }}
                axisLine={{ stroke: '#E6E1D6' }}
              />
              <YAxis
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                tick={{ fill: '#57534E', fontSize: 12 }}
                axisLine={{ stroke: '#E6E1D6' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181B',
                  borderColor: '#00838B',
                  borderRadius: '12px',
                  color: '#FAF9F5',
                  fontSize: '12px',
                }}
                formatter={(value: any, name?: string | number) => [
                  `$${Number(value).toLocaleString()} USD`,
                  name === 'wholesaleSales'
                    ? isAr
                      ? 'مبيعات الجملة B2B'
                      : 'Wholesale B2B'
                    : isAr
                      ? 'مبيعات التجزئة'
                      : 'Retail Sales',
                ]}
              />
              <Legend
                formatter={(value) =>
                  value === 'wholesaleSales'
                    ? isAr
                      ? 'مبيعات الجملة B2B'
                      : 'Wholesale B2B'
                    : isAr
                      ? 'مبيعات التجزئة'
                      : 'Retail Sales'
                }
              />
              <Area
                type="monotone"
                dataKey="wholesaleSales"
                stroke="#00838B"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#goldGradient)"
              />
              <Area
                type="monotone"
                dataKey="retailSales"
                stroke="#18181B"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#onyxGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CHART 2 & CHART 3: Top Requested Products + Branch Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* CHART 2: Top Requested Products BarChart */}
        <div className="lg:col-span-7 bg-white border border-[#E6E1D6] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-bold text-[#18181B] flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#00838B]" />
                  <span>
                    {isAr
                      ? '2. المعدات والمنتجات الأكثر طلبًا (FALCONS & OKHR)'
                      : '2. Most Requested Hardware Models'}
                  </span>
                </h3>
                <p className="text-xs text-[#78716C] mt-0.5">
                  {isAr
                    ? 'ترتيب أعلى الموديلات طلباً من التجار والمقاولين حسب عدد الطلبيات'
                    : 'Top performing models ranked by order volume across all branches'}
                </p>
              </div>
            </div>

            <div className="h-80 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topRequestedProducts}
                  layout="vertical"
                  margin={{ top: 5, right: 25, left: 25, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" />
                  <XAxis
                    type="number"
                    tick={{ fill: '#57534E', fontSize: 11 }}
                    axisLine={{ stroke: '#E6E1D6' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="model"
                    width={90}
                    tick={{ fill: '#18181B', fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: '#E6E1D6' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181B',
                      borderColor: '#00838B',
                      borderRadius: '12px',
                      color: '#FAF9F5',
                      fontSize: '12px',
                    }}
                    formatter={(value: any, name?: string | number) => [
                      name === 'orders'
                        ? `${value} ${isAr ? 'طلبية' : 'Orders'}`
                        : `$${Number(value).toLocaleString()} USD`,
                      name === 'orders'
                        ? isAr
                          ? 'عدد الطلبات'
                          : 'Orders Count'
                        : isAr
                          ? 'إجمالي الإيرادات'
                          : 'Revenue',
                    ]}
                  />
                  <Bar
                    dataKey="orders"
                    name="orders"
                    radius={[0, 6, 6, 0]}
                    barSize={20}
                  >
                    {topRequestedProducts.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={entry.brand === 'FALCONS' ? '#00838B' : '#18181B'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#EFECE6] flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
            <span>
              {isAr
                ? 'تتصدر ماكينات اللحام MIG 271 ومطارق SDS اوخر قائمة طلبات الجملة هذا الموسم.'
                : 'MIG 271 Welders and OKHR SDS Hammers lead B2B wholesale demand.'}
            </span>
            <span className="font-mono-tabular font-bold text-[#00838B]">
              FALCONS (ذهبي) · OKHR (أونيكس)
            </span>
          </div>
        </div>

        {/* CHART 3: Branch Activity & Fulfillment Share */}
        <div className="lg:col-span-5 bg-white border border-[#E6E1D6] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#18181B] flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-[#00838B]" />
              <span>
                {isAr
                  ? '3. نشاط الفروع الثلاثة (سرمدا · حلب · طرطوس)'
                  : '3. Regional Branch Fulfillment Activity'}
              </span>
            </h3>
            <p className="text-xs text-[#78716C] mb-4">
              {isAr
                ? 'مقارنة طلبات الجملة والتجزئة وحصة التوزيع لكل فرع خلال الفترة الماضية'
                : 'Comparison of wholesale & retail order volume across regional hubs'}
            </p>

            {/* Stacked / Grouped BarChart of Branch Orders */}
            <div className="h-52 w-full mb-4" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={branchActivityData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFECE6" />
                  <XAxis
                    dataKey="branchName"
                    tick={{ fill: '#18181B', fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: '#E6E1D6' }}
                  />
                  <YAxis
                    tick={{ fill: '#57534E', fontSize: 11 }}
                    axisLine={{ stroke: '#E6E1D6' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181B',
                      borderColor: '#00838B',
                      borderRadius: '12px',
                      color: '#FAF9F5',
                      fontSize: '12px',
                    }}
                  />
                  <Legend
                    formatter={(val) =>
                      val === 'wholesaleOrders'
                        ? isAr
                          ? 'طلبات جملة B2B'
                          : 'Wholesale Orders'
                        : isAr
                          ? 'طلبات تجزئة'
                          : 'Retail Orders'
                    }
                  />
                  <Bar
                    dataKey="wholesaleOrders"
                    fill="#00838B"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="retailOrders"
                    fill="#18181B"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Branch Revenue & Share Breakdown List + Mini PieChart */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-4 border-t border-[#EFECE6]">
              <div className="sm:col-span-5 h-36" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={branchActivityData}
                      dataKey="share"
                      nameKey="branchName"
                      cx="50%"
                      cy="50%"
                      innerRadius={28}
                      outerRadius={52}
                      paddingAngle={3}
                    >
                      {branchActivityData.map((entry) => (
                        <Cell key={entry.id} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [`${val}%`, isAr ? 'الحصة' : 'Share']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="sm:col-span-7 space-y-2.5 text-xs">
                {branchActivityData.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: b.color }}
                      />
                      <span className="font-bold text-[#18181B]">
                        {b.branchName}
                      </span>
                    </div>
                    <div className="font-mono-tabular text-end">
                      <span className="font-bold text-[#18181B]">
                        ${(b.revenue / 1000).toFixed(0)}k
                      </span>
                      <span className="text-[#00838B] ms-1.5 font-semibold">
                        ({b.share}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
