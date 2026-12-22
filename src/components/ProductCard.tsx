import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  MessageCircle,
  Scale,
  ShoppingBag,
} from 'lucide-react';
import {
  CategoryInfo,
  Language,
  OrderMode,
  Product,
} from '../types/catalog';
import {
  calculateDiscountPercent,
  calculateWholesaleTierPrices,
} from '../utils/catalogLogic';
import { ProductIllustration } from './ProductIllustration';

interface ProductCardProps {
  product: Product;
  category?: CategoryInfo;
  lang: Language;
  orderMode: OrderMode;
  isCompared: boolean;
  inCartQty: number;
  onAddToCart: (product: Product, qty: number) => void;
  onDirectWhatsApp: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  onOpenDetail: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  category,
  lang,
  orderMode,
  isCompared,
  inCartQty,
  onAddToCart,
  onDirectWhatsApp,
  onToggleCompare,
  onOpenDetail,
}) => {
  const isAr = lang === 'ar';
  const title = isAr ? product.nameAr : product.nameEn;
  const categoryName = category
    ? isAr
      ? category.nameAr
      : category.nameEn
    : '';

  const defaultAddQty =
    orderMode === 'wholesale' ? product.wholesaleMinQty : 1;

  const discountPct = calculateDiscountPercent(
    product.retailPrice,
    product.originalPrice
  );

  const { tier15Price, tier20Price } = calculateWholesaleTierPrices(
    product.retailPrice
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className="group bg-white border border-[#E6E1D6] hover:border-[#00838B] rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-300 hover:shadow-[0_20px_44px_-14px_rgba(0,131,139,0.18)]"
      data-testid={`product-card-${product.modelCode}`}
    >
      <div>
        {/* Image Frame (65% visual dominance on Pearl backdrop) */}
        <div className="relative h-60 w-full border-b border-[#EFECE6] overflow-hidden">
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            aria-label={
              isAr
                ? `عرض تفاصيل ${product.nameAr}`
                : `View details for ${product.nameEn}`
            }
            className="w-full h-full block text-start focus:outline-none"
          >
            <ProductIllustration
              type={product.illustrationType}
              brand={product.brand}
              modelCode={product.modelCode}
              customImageUrl={product.customImageUrl}
            />
          </button>

          {/* Subtle Top Utility Actions */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none">
            <span className="text-[11px] font-mono-tabular font-semibold tracking-wider text-[#57534E] bg-[#FAF9F5]/90 backdrop-blur-sm px-2.5 py-1 rounded border border-[#E6E1D6]">
              {product.brand} · {product.modelCode}
            </span>

            <div className="flex items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                aria-label={
                  isAr
                    ? `مقارنة ${product.nameAr}`
                    : `Compare ${product.nameEn}`
                }
                className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors border whitespace-nowrap shrink-0 ${
                  isCompared
                    ? 'bg-[#18181B] text-[#FAF9F5] border-[#18181B]'
                    : 'bg-[#FAF9F5]/90 text-[#18181B] border-[#E6E1D6] hover:border-[#00838B]'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>
                  {isCompared
                    ? isAr
                      ? 'في المقارنة'
                      : 'Comparing'
                    : isAr
                      ? 'قارن'
                      : 'Compare'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Clean Metadata & Title (Zero-Pill Discipline) */}
        <div className="p-6 pb-4">
          <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] mb-2">
            <span className="truncate">{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                !product.inStock
                  ? 'text-[#991B1B] font-medium'
                  : discountPct > 0
                    ? 'text-[#00838B] font-semibold'
                    : 'text-[#18181B] font-medium'
              }
            >
              {!product.inStock
                ? isAr
                  ? 'نفد من المخزون'
                  : 'Out of Stock'
                : discountPct > 0
                  ? isAr
                    ? product.offerBadgeAr || `عرض خاص · خصم ${discountPct}%`
                    : product.offerBadgeEn || `Special · ${discountPct}% Off`
                  : isAr
                    ? 'متوفر للتسليم الفوري'
                    : 'In Stock'}
            </span>
          </div>

          <h3 className="text-base font-semibold text-[#18181B] leading-snug mb-3 line-clamp-2 min-h-[2.75rem]">
            <button
              type="button"
              onClick={() => onOpenDetail(product)}
              className="text-start hover:text-[#00838B] transition-colors"
            >
              {title}
            </button>
          </h3>

          {/* Unboxed Technical Specs Line with Typographic Separators */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-tabular text-[#57534E] pt-2 border-t border-[#F3F1EC]">
            {product.quickSpecs.map((spec, idx) => (
              <React.Fragment key={spec}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#00838B]">
                    ·
                  </span>
                )}
                <span>{spec}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Price & actions footer: one clear price, dealer pricing as a quiet link */}
      <div className="px-6 pb-6 pt-5 border-t border-[#F3F1EC]">
        <div className="flex items-end justify-between gap-3 mb-4">
          <div className="min-w-0">
            <span className="block text-[11px] tracking-wide text-[#78716C]">
              {isAr ? 'السعر' : 'Price'}
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold font-mono-tabular text-[#18181B]">
                ${product.retailPrice}
              </span>
              {product.originalPrice &&
                product.originalPrice > product.retailPrice && (
                  <span className="text-xs font-mono-tabular text-[#78716C] line-through">
                    ${product.originalPrice}
                  </span>
                )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="group inline-flex items-center gap-1 text-xs font-semibold text-[#00838B] hover:text-[#006B72] whitespace-nowrap transition-colors"
          >
            <span>
              {isAr
                ? `سعر التاجر من $${tier20Price}`
                : `Dealer price from $${tier20Price}`}
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Dual Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onAddToCart(product, defaultAddQty)}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              !product.inStock
                ? 'bg-[#E6E1D6] text-[#78716C] cursor-not-allowed'
                : inCartQty > 0
                  ? 'bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A]'
                  : 'bg-[#00838B] text-white hover:bg-[#006B72]'
            }`}
          >
            {inCartQty > 0 ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#22B2BC]" />
                <span>
                  {isAr
                    ? `في السلة (${inCartQty})`
                    : `In Bag (${inCartQty})`}
                </span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>
                  {orderMode === 'wholesale'
                    ? isAr
                      ? `أضف للجملة (${product.wholesaleMinQty}+)`
                      : `Add MOQ (${product.wholesaleMinQty}+)`
                    : isAr
                      ? 'إضافة للسلة'
                      : 'Add to Cart'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onDirectWhatsApp(product)}
            className="py-2.5 px-3 rounded-xl text-xs font-semibold bg-white text-[#18181B] border border-[#D6CEBF] hover:border-[#00838B] hover:bg-[#F3F1EC] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#00838B]" />
            <span>{isAr ? 'اطلب عبر واتساب' : 'Order via WhatsApp'}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
};
