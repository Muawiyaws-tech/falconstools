import React from 'react';
import { Scale, ShoppingBag, Trash2, X } from 'lucide-react';
import { Language, OrderMode, Product } from '../types/catalog';
import { ProductIllustration } from './ProductIllustration';

interface CompareDrawerProps {
  isOpen: boolean;
  comparedProducts: Product[];
  lang: Language;
  orderMode: OrderMode;
  onClose: () => void;
  onRemoveProduct: (productId: string) => void;
  onClearAll: () => void;
  onAddToCart: (product: Product, qty: number) => void;
}

export const CompareDrawer: React.FC<CompareDrawerProps> = ({
  isOpen,
  comparedProducts,
  lang,
  orderMode,
  onClose,
  onRemoveProduct,
  onClearAll,
  onAddToCart,
}) => {
  if (!isOpen) return null;

  const isAr = lang === 'ar';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#18181B]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'مقارنة المعدات الهندسية' : 'Compare Engineering Tools'}
    >
      <div className="bg-[#FAF9F5] border border-[#E6E1D6] sm:rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E6E1D6]">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-[#00838B]" />
            <h2 className="text-lg font-bold text-[#18181B]">
              {isAr
                ? `مقارنة المواصفات الهندسية (${comparedProducts.length})`
                : `Side-by-Side Technical Comparison (${comparedProducts.length})`}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {comparedProducts.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-medium text-[#78716C] hover:text-[#991B1B] transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'مسح الكل' : 'Clear All'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? 'إغلاق المقارنة' : 'Close comparison'}
              className="p-2 rounded-lg text-[#57534E] hover:text-[#18181B] hover:bg-[#F3F1EC] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Comparison Table Content */}
        <div className="p-6 overflow-x-auto overflow-y-auto">
          {comparedProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm text-[#57534E]">
                {isAr
                  ? 'لم تقم باختيار أي معدات للمقارنة بعد. اضغط على زر "قارن" في أي بطاقة منتج.'
                  : 'No tools selected for comparison yet. Click "Compare" on any product card.'}
              </p>
            </div>
          ) : (
            <table className="w-full border-collapse text-start min-w-[640px]">
              <thead>
                <tr>
                  <th className="w-44 p-4 bg-[#F3F1EC] border border-[#E6E1D6] text-xs font-semibold text-[#57534E] align-top">
                    {isAr ? 'المعيار الهندسي' : 'Technical Parameter'}
                  </th>
                  {comparedProducts.map((p) => (
                    <th
                      key={p.id}
                      className="p-4 bg-white border border-[#E6E1D6] align-top min-w-[210px]"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono-tabular font-bold text-[#00838B]">
                          {p.brand} · {p.modelCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveProduct(p.id)}
                          aria-label={
                            isAr
                              ? `إزالة ${p.nameAr} من المقارنة`
                              : `Remove ${p.nameEn} from comparison`
                          }
                          className="text-[#78716C] hover:text-[#991B1B] p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="h-32 w-full rounded-lg overflow-hidden border border-[#F3F1EC] mb-3">
                        <ProductIllustration
                          type={p.illustrationType}
                          brand={p.brand}
                          modelCode={p.modelCode}
                          customImageUrl={p.customImageUrl}
                        />
                      </div>
                      <p className="text-sm font-bold text-[#18181B] line-clamp-2 mb-2">
                        {isAr ? p.nameAr : p.nameEn}
                      </p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-xs">
                <tr>
                  <td className="p-3.5 bg-[#F3F1EC] border border-[#E6E1D6] font-semibold text-[#18181B]">
                    {isAr ? 'سعر التجزئة / الجملة' : 'Retail / Wholesale'}
                  </td>
                  {comparedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-3.5 bg-white border border-[#E6E1D6] font-mono-tabular"
                    >
                      <span className="text-base font-bold text-[#18181B]">
                        ${p.retailPrice}
                      </span>
                      <span className="block text-[11px] text-[#78716C] font-sans mt-0.5">
                        {isAr
                          ? `الحد الأدنى للجملة: ${p.wholesaleMinQty} قطع`
                          : `Wholesale MOQ: ${p.wholesaleMinQty} pcs`}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 bg-[#F3F1EC] border border-[#E6E1D6] font-semibold text-[#18181B]">
                    {isAr ? 'الفولتية والتغذية' : 'Voltage / Power Supply'}
                  </td>
                  {comparedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-3.5 bg-white border border-[#E6E1D6] font-mono-tabular text-[#18181B]"
                    >
                      {p.technicalSpecs?.voltage || '220V / 21V'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 bg-[#F3F1EC] border border-[#E6E1D6] font-semibold text-[#18181B]">
                    {isAr ? 'العزم / الاستطاعة' : 'Torque / Output'}
                  </td>
                  {comparedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-3.5 bg-white border border-[#E6E1D6] font-mono-tabular font-medium text-[#18181B]"
                    >
                      {p.technicalSpecs?.powerOrTorque || 'Heavy Duty'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 bg-[#F3F1EC] border border-[#E6E1D6] font-semibold text-[#18181B]">
                    {isAr ? 'سرعة الدوران (RPM)' : 'Rotational Speed (RPM)'}
                  </td>
                  {comparedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-3.5 bg-white border border-[#E6E1D6] font-mono-tabular text-[#18181B]"
                    >
                      {p.technicalSpecs?.rpm || 'Industrial Grade'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 bg-[#F3F1EC] border border-[#E6E1D6] font-semibold text-[#18181B]">
                    {isAr ? 'الوزن الصافي' : 'Net Weight'}
                  </td>
                  {comparedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-3.5 bg-white border border-[#E6E1D6] font-mono-tabular text-[#18181B]"
                    >
                      {p.technicalSpecs?.weight || '2.5 kg'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 bg-[#F3F1EC] border border-[#E6E1D6] font-semibold text-[#18181B]">
                    {isAr ? 'الضمان والكفالة' : 'Warranty'}
                  </td>
                  {comparedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-3.5 bg-white border border-[#E6E1D6] text-[#00838B] font-medium"
                    >
                      {isAr
                        ? p.technicalSpecs?.warrantyAr || 'كفالة لمدة سنة'
                        : p.technicalSpecs?.warrantyEn || '1-Year Warranty'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 bg-[#F3F1EC] border border-[#E6E1D6] font-semibold text-[#18181B]">
                    {isAr ? 'الإجراء المباشر' : 'Quick Action'}
                  </td>
                  {comparedProducts.map((p) => (
                    <td
                      key={p.id}
                      className="p-3.5 bg-white border border-[#E6E1D6]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onAddToCart(
                            p,
                            orderMode === 'wholesale' ? p.wholesaleMinQty : 1
                          )
                        }
                        className="w-full py-2 px-3 rounded-lg bg-[#00838B] text-white hover:bg-[#006B72] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>
                          {isAr ? 'إضافة للسلة' : 'Add to Cart'}
                        </span>
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
