import {ArrowLeft, Check, Package} from 'lucide-react';
import {
  getLocalizedProduct,
  translateCategory,
  translateFlavor,
  useLanguage,
} from '../i18n';
import type {Product} from '../types';
import {ProductVisual} from './ProductVisual';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  onBack,
  onSelectProduct,
}: ProductDetailPageProps) {
  const {lang} = useLanguage();
  const displayProduct = getLocalizedProduct(product, lang);

  return (
    <div className="bg-white py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#5E6E60] mb-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-semibold text-[#315C32] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {lang === 'en'
                ? 'Back to product catalog'
                : 'Quay lại danh mục sản phẩm'}
            </span>
          </button>
          <span aria-hidden="true">/</span>
          <span>{translateCategory(displayProduct.fruitCategory, lang)}</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#1A261B] font-medium truncate">
            {displayProduct.name}
          </span>
        </div>

        {/* Contiguous Product Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sticky Studio Visual */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]">
              <ProductVisual
                imageUrl={displayProduct.imageUrl}
                alt={displayProduct.name}
              />
            </div>
          </div>

          {/* Right Contiguous Detail & Quote Module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="text-xs font-medium text-[#5E6E60] mb-2">
                {translateCategory(displayProduct.fruitCategory, lang)} ·{' '}
                {lang === 'en' ? 'Flavor: ' : 'Hương vị: '}
                {translateFlavor(displayProduct.flavor, lang)}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
                {displayProduct.name}
              </h1>
              <p className="mt-4 text-base text-[#465548] leading-relaxed">
                {displayProduct.fullDescription}
              </p>
            </div>

            {/* Structured Product Specifications */}
            <div className="divide-y divide-[#EAEDE4] border-y border-[#EAEDE4]">
              {displayProduct.ingredients.trim() && (
                <div className="py-4">
                  <h2 className="text-sm font-semibold text-[#1A261B] mb-1.5">
                    {lang === 'en' ? 'Ingredients' : 'Thành phần nguyên liệu'}
                  </h2>
                  <p className="text-sm text-[#4B5B4D] leading-relaxed">
                    {displayProduct.ingredients}
                  </p>
                </div>
              )}

              {displayProduct.highlights.length > 0 && (
                <div className="py-4">
                  <h2 className="text-sm font-semibold text-[#1A261B] mb-2">
                    {lang === 'en' ? 'Key Highlights' : 'Đặc điểm nổi bật'}
                  </h2>
                  <ul className="space-y-2">
                    {displayProduct.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[#4B5B4D]"
                      >
                        <Check
                          className="w-4 h-4 text-[#8DBF45] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {displayProduct.packagingSpecs.trim() && (
                <div className="py-4">
                  <h2 className="text-sm font-semibold text-[#1A261B] mb-1.5 flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#315C32]" aria-hidden="true" />
                    <span>
                      {lang === 'en'
                        ? 'Packaging Specifications'
                        : 'Quy cách đóng gói'}
                    </span>
                  </h2>
                  <p className="text-sm text-[#4B5B4D] leading-relaxed">
                    {displayProduct.packagingSpecs}
                  </p>
                </div>
              )}

              {displayProduct.storageInfo.trim() && (
                <div className="py-4">
                  <h2 className="text-sm font-semibold text-[#1A261B] mb-1.5">
                    {lang === 'en'
                      ? 'Storage Instructions'
                      : 'Thông tin bảo quản'}
                  </h2>
                  <p className="text-sm text-[#4B5B4D] leading-relaxed">
                    {displayProduct.storageInfo}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#EAEDE4]">
            <h2 className="font-display text-2xl font-bold text-[#1A261B] mb-6">
              {lang === 'en'
                ? 'Other Soft-Dried Fruit Products'
                : 'Các sản phẩm trái cây sấy dẻo khác'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProducts.map((item) => {
                const displayItem = getLocalizedProduct(item, lang);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="text-left bg-white border border-[#E5E8E0] rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="aspect-[4/3] bg-[#F7F8F4]">
                      <ProductVisual
                        imageUrl={displayItem.imageUrl}
                        alt={displayItem.name}
                      />
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-[#5E6E60] mb-1">
                        {translateCategory(displayItem.fruitCategory, lang)} ·{' '}
                        {translateFlavor(displayItem.flavor, lang)}
                      </div>
                      <div className="font-semibold text-[#1A261B]">
                        {displayItem.name}
                      </div>
                      <div className="mt-2 text-xs font-semibold text-[#315C32]">
                        {lang === 'en' ? 'View details →' : 'Xem chi tiết →'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
