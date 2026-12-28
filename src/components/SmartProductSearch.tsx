import {ArrowRight, Pencil, Plus, Search, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {
  getLocalizedProduct,
  translateCategory,
  translateFlavor,
  useLanguage,
  type Language,
} from '../i18n';
import type {FlavorProfile, FruitCategory, Product} from '../types';
import {
  getProductFruitCategories,
  getProductLineLabel,
  getProductLines,
  normalizeProductText,
  PRODUCT_LINE_ORDER,
  type ProductLineId,
} from '../utils/productGroups';
import {ProductVisual} from './ProductVisual';

interface SmartProductSearchProps {
  products: Product[];
  loading: boolean;
  onSelectProduct: (product: Product) => void;
  onContact: () => void;
  onNavigateHome?: () => void;
  initialLine?: 'all' | ProductLineId;
  onSelectLine?: (line: 'all' | ProductLineId) => void;
  title?: string;
  subtitle?: string;
  editMode?: boolean;
  onEditProduct?: (product: Product) => void;
  onCreateProduct?: () => void;
  productLineOrder?: ProductLineId[];
}

const FRUIT_CATEGORIES: Array<'Tất cả' | FruitCategory> = [
  'Tất cả',
  'Xoài',
  'Thanh long',
  'Mít',
  'Chanh dây',
  'Vỏ bưởi',
  'Mãng cầu',
  'Thơm (Dứa)',
  'Ổi',
  'Cam',
  'Đu đủ',
  'Khác',
];

const FLAVOR_FILTERS: Array<'Tất cả vị' | FlavorProfile> = [
  'Tất cả vị',
  'Nguyên bản',
  'Ít đường',
  'Muối ớt',
  'Mật ong & Thảo mộc',
];

const normalizeText = normalizeProductText;

export function formatVnd(
  value: number | null,
  lang: Language = 'vi',
): string {
  if (value === null || value === undefined) {
    return lang === 'en' ? 'Price on request' : 'Chưa cập nhật giá';
  }
  return `${new Intl.NumberFormat('vi-VN').format(value)} đ`;
}

export function SmartProductSearch({
  products,
  loading,
  onSelectProduct,
  onContact,
  onNavigateHome,
  initialLine = 'all',
  onSelectLine,
  title,
  subtitle,
  editMode = false,
  onEditProduct,
  onCreateProduct,
  productLineOrder,
}: SmartProductSearchProps) {
  const {lang} = useLanguage();
  const [query, setQuery] = useState('');
  const [selectedLine, setSelectedLine] = useState<'all' | ProductLineId>(
    initialLine,
  );
  const [selectedCategory, setSelectedCategory] = useState<'Tất cả' | FruitCategory>('Tất cả');
  const [selectedFlavor, setSelectedFlavor] = useState<'Tất cả vị' | FlavorProfile>('Tất cả vị');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedLine(initialLine);
  }, [initialLine]);

  const handleChooseLine = (line: 'all' | ProductLineId) => {
    setSelectedLine(line);
    onSelectLine?.(line);
  };

  const headingTitle =
    title ??
    (lang === 'en'
      ? 'Explore & Search Soft-Dried Fruits'
      : 'Khám phá & tìm kiếm trái cây sấy dẻo');
  const headingSubtitle =
    subtitle ??
    (lang === 'en'
      ? 'Quickly search by fruit variety, flavor profile, or packaging format for retail and wholesale distribution.'
      : 'Tìm nhanh theo tên trái cây, hương vị hoặc quy cách đóng gói phù hợp nhu cầu bán lẻ và phân phối sỉ.');

  const localizedProducts = useMemo(
    () =>
      products.map((raw) => ({
        raw,
        display: getLocalizedProduct(raw, lang),
        en: getLocalizedProduct(raw, 'en'),
        lineIds: getProductLines(raw),
        fruitCats: getProductFruitCategories(raw),
      })),
    [products, lang],
  );

  const visibleLines = useMemo(() => {
    const counts = new Map<ProductLineId, number>();
    for (const item of localizedProducts) {
      for (const lineId of item.lineIds) {
        counts.set(lineId, (counts.get(lineId) ?? 0) + 1);
      }
    }
    const baseOrder: ProductLineId[] =
      productLineOrder && productLineOrder.length > 0
        ? [
            ...productLineOrder.filter((id) => PRODUCT_LINE_ORDER.includes(id)),
            ...PRODUCT_LINE_ORDER.filter((id) => !productLineOrder.includes(id)),
          ]
        : PRODUCT_LINE_ORDER;
    const seen = new Set<ProductLineId>();
    const ordered: ProductLineId[] = [];
    for (const id of baseOrder) {
      if (!seen.has(id)) {
        seen.add(id);
        ordered.push(id);
      }
    }
    return ordered
      .filter((id) => (counts.get(id) ?? 0) > 0)
      .map((id) => ({
        id,
        count: counts.get(id) ?? 0,
      }));
  }, [localizedProducts, productLineOrder]);

  const visibleCategories = useMemo(() => {
    if (loading || products.length === 0) return FRUIT_CATEGORIES;
    const present = new Set<FruitCategory>(
      products.flatMap((p) => getProductFruitCategories(p)),
    );
    return FRUIT_CATEGORIES.filter(
      (cat) => cat === 'Tất cả' || present.has(cat),
    );
  }, [loading, products]);

  const visibleFlavors = useMemo(() => {
    if (loading || products.length === 0) return FLAVOR_FILTERS;
    const present = new Set(products.map((p) => p.flavor));
    return FLAVOR_FILTERS.filter(
      (flv) => flv === 'Tất cả vị' || present.has(flv),
    );
  }, [loading, products]);

  const suggestions = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    const normQ = normalizeText(q);
    return localizedProducts
      .filter(({raw, en, lineIds, fruitCats}) => {
        const lineText = lineIds
          .map(
            (id) =>
              `${getProductLineLabel(id, 'vi')} ${getProductLineLabel(id, 'en')}`,
          )
          .join(' ');
        const fruitText = fruitCats
          .map((cat) => `${cat} ${translateCategory(cat, 'en')}`)
          .join(' ');
        const hay = normalizeText(
          `${raw.name} ${fruitText} ${raw.flavor} ${raw.ingredients} ${en.name} ${translateFlavor(raw.flavor, 'en')} ${lineText}`,
        );
        return hay.includes(normQ);
      })
      .slice(0, 6);
  }, [localizedProducts, query]);

  const filteredProducts = useMemo(() => {
    const q = normalizeText(query.trim());
    return localizedProducts.filter(({raw, en, lineIds, fruitCats}) => {
      if (selectedLine !== 'all' && !lineIds.includes(selectedLine)) {
        return false;
      }
      if (selectedCategory !== 'Tất cả' && !fruitCats.includes(selectedCategory)) {
        return false;
      }
      if (selectedFlavor !== 'Tất cả vị' && raw.flavor !== selectedFlavor) {
        return false;
      }
      if (q) {
        const lineText = lineIds
          .map(
            (id) =>
              `${getProductLineLabel(id, 'vi')} ${getProductLineLabel(id, 'en')}`,
          )
          .join(' ');
        const fruitText = fruitCats
          .map((cat) => `${cat} ${translateCategory(cat, 'en')}`)
          .join(' ');
        const hay = normalizeText(
          `${raw.name} ${fruitText} ${raw.flavor} ${raw.shortDescription} ${raw.ingredients} ${en.name} ${en.shortDescription} ${translateFlavor(raw.flavor, 'en')} ${lineText}`,
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [localizedProducts, query, selectedLine, selectedCategory, selectedFlavor]);

  const resetFilters = () => {
    setQuery('');
    handleChooseLine('all');
    setSelectedCategory('Tất cả');
    setSelectedFlavor('Tất cả vị');
    setSuggestionsOpen(false);
  };

  return (
    <section id="tim-kiem-san-pham" className="py-12 lg:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean URL-backed Breadcrumb */}
        <nav
          aria-label={lang === 'en' ? 'Breadcrumb' : 'Đường dẫn danh mục'}
          className="flex flex-wrap items-center gap-2 text-xs text-[#5E6E60] mb-8"
        >
          <a
            href="/"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                return;
              }
              if (onNavigateHome) {
                e.preventDefault();
                onNavigateHome();
              }
            }}
            className="hover:text-[#315C32] hover:underline transition-colors cursor-pointer"
          >
            {lang === 'en' ? 'Home' : 'Trang chủ'}
          </a>
          <span aria-hidden="true">/</span>
          {selectedLine === 'all' ? (
            <span className="text-[#1A261B] font-semibold">
              {lang === 'en' ? 'Products' : 'Sản phẩm'}
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleChooseLine('all')}
                className="hover:text-[#315C32] hover:underline transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Products' : 'Sản phẩm'}
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#1A261B] font-semibold">
                {getProductLineLabel(selectedLine, lang)}
              </span>
            </>
          )}
        </nav>

        {/* Heading + Search Console */}
        <div className="max-w-4xl mx-auto text-center mb-10">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-3">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B]">
              {headingTitle}
            </h2>
            {editMode && onCreateProduct && (
              <button
                type="button"
                onClick={onCreateProduct}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Add Product' : 'Thêm sản phẩm'}</span>
              </button>
            )}
          </div>
          <p className="text-base text-[#526054] mb-8">{headingSubtitle}</p>

          {/* Prominent Smart Search Bar */}
          <div
            ref={searchBoxRef}
            className="relative text-left"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setSuggestionsOpen(false);
              }
            }}
          >
            <div className="flex items-center bg-[#FAFBF8] border-2 border-[#D4DFC5] focus-within:border-[#8DBF45] focus-within:bg-white rounded-xl px-4 py-1.5 transition-colors duration-150">
              <Search className="w-5 h-5 text-[#315C32] shrink-0 mr-3" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onFocus={() => setSuggestionsOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSuggestionsOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSuggestionsOpen(false);
                  }
                }}
                placeholder={
                  lang === 'en'
                    ? 'Which soft-dried fruit are you looking for?'
                    : 'Bạn đang tìm kiếm loại trái cây sấy dẻo nào?'
                }
                aria-label={
                  lang === 'en'
                    ? 'Search soft-dried fruits'
                    : 'Tìm kiếm trái cây sấy dẻo'
                }
                className="w-full py-2.5 bg-transparent text-base text-[#1A261B] placeholder:text-[#748276] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSuggestionsOpen(false);
                  }}
                  aria-label={
                    lang === 'en' ? 'Clear search' : 'Xóa từ khóa tìm kiếm'
                  }
                  className="p-2 text-[#647366] hover:text-[#1A261B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Live Autocomplete Suggestions */}
            {suggestionsOpen && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#DCE3D2] rounded-xl shadow-lg z-30 overflow-hidden">
                {suggestions.length > 0 ? (
                  <ul
                    role="listbox"
                    aria-label={
                      lang === 'en' ? 'Product suggestions' : 'Gợi ý sản phẩm'
                    }
                  >
                    {suggestions.map(({raw, display, fruitCats}) => (
                      <li key={raw.id} className="border-b border-[#F1F3ED] last:border-b-0">
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setSuggestionsOpen(false);
                            onSelectProduct(raw);
                          }}
                          className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-[#F7FAF2] text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-9 rounded-md overflow-hidden shrink-0 border border-[#E5E8E0]">
                              <ProductVisual imageUrl={display.imageUrl} alt={display.name} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#1A261B] truncate">
                                {display.name}
                              </div>
                              <div className="text-xs text-[#647366] truncate">
                                {fruitCats
                                  .map((cat) => translateCategory(cat, lang))
                                  .join(', ')}{' '}
                                · {translateFlavor(display.flavor, lang)}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-medium text-[#315C32] whitespace-nowrap shrink-0">
                            {lang === 'en' ? 'View details →' : 'Xem chi tiết →'}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-4 py-3 text-sm text-[#5A695C] flex items-center justify-between gap-4">
                    <span>
                      {lang === 'en'
                        ? `No products matching "${query}"`
                        : `Không có sản phẩm trùng khớp với "${query}"`}
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setSuggestionsOpen(false);
                        onContact();
                      }}
                      className="text-xs font-semibold text-[#315C32] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      {lang === 'en' ? 'Contact Us →' : 'Liên hệ →'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Product Line, Category & Flavor Filter Controls */}
        <div className="space-y-4 mb-10 pb-6 border-b border-[#EAEDE4]">
          {visibleLines.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#526054] mr-2">
                {lang === 'en' ? 'Product Line:' : 'Dòng sản phẩm:'}
              </span>
              <button
                type="button"
                onClick={() => handleChooseLine('all')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  selectedLine === 'all'
                    ? 'bg-[#315C32] text-white font-semibold'
                    : 'bg-[#F5F7F2] text-[#415042] hover:bg-[#EAF1DF]'
                }`}
              >
                {lang === 'en'
                  ? `All (${products.length})`
                  : `Tất cả (${products.length})`}
              </button>
              {visibleLines.map((line) => {
                const active = selectedLine === line.id;
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => handleChooseLine(line.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#315C32] text-white font-semibold'
                        : 'bg-[#F5F7F2] text-[#415042] hover:bg-[#EAF1DF]'
                    }`}
                  >
                    {getProductLineLabel(line.id, lang, true)} ({line.count})
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#526054] mr-2">
              {lang === 'en' ? 'Fruit Category:' : 'Nhóm trái cây:'}
            </span>
            {visibleCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#315C32] text-white'
                      : 'bg-[#F5F7F2] text-[#415042] hover:bg-[#EAF1DF]'
                  }`}
                >
                  {translateCategory(cat, lang)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#526054] mr-2">
                {lang === 'en' ? 'Flavor:' : 'Hương vị:'}
              </span>
              {visibleFlavors.map((flv) => {
                const active = selectedFlavor === flv;
                return (
                  <button
                    key={flv}
                    type="button"
                    onClick={() => setSelectedFlavor(flv)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#8DBF45] bg-[#F2F8E8] text-[#284D29] font-semibold'
                        : 'border-[#E2E6DC] bg-white text-[#4E5E50] hover:border-[#C5D1B6]'
                    }`}
                  >
                    {translateFlavor(flv, lang)}
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-[#5E6D5F] tabular-nums">
              {lang === 'en' ? (
                <>
                  Showing{' '}
                  <strong className="text-[#1A261B]">
                    {filteredProducts.length}
                  </strong>{' '}
                  products
                </>
              ) : (
                <>
                  Hiển thị{' '}
                  <strong className="text-[#1A261B]">
                    {filteredProducts.length}
                  </strong>{' '}
                  sản phẩm
                </>
              )}
              {(query || selectedLine !== 'all' || selectedCategory !== 'Tất cả' || selectedFlavor !== 'Tất cả vị') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-3 text-[#315C32] font-semibold hover:underline cursor-pointer"
                >
                  {lang === 'en' ? 'Reset filters' : 'Đặt lại bộ lọc'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="border border-[#E6E9E0] rounded-xl overflow-hidden bg-white animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F2F4EE]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-[#EAEDE5] rounded" />
                  <div className="h-5 w-3/4 bg-[#EAEDE5] rounded" />
                  <div className="h-4 w-full bg-[#F2F4EE] rounded" />
                  <div className="h-9 w-full bg-[#EAEDE5] rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          /* Empty State with Consult CTA */
          <div className="max-w-xl mx-auto py-14 px-6 text-center bg-[#FAFBF7] border border-[#E3E8DA] rounded-2xl">
            <h3 className="font-display text-2xl font-bold text-[#1A261B] mb-2">
              {lang === 'en'
                ? 'No matching products found'
                : 'Chưa tìm thấy sản phẩm phù hợp'}
            </h3>
            <p className="text-sm text-[#556457] leading-relaxed mb-6">
              {lang === 'en' ? (
                <>
                  No soft-dried fruit SKUs currently match{' '}
                  {query ? <strong>&ldquo;{query}&rdquo;</strong> : 'your selected filters'}.
                  Le Trung Thien Ltd., Co. also offers custom processing and OEM manufacturing for partners.
                </>
              ) : (
                <>
                  Hiện chưa có dòng trái cây sấy dẻo khớp với từ khóa{' '}
                  {query ? <strong>&ldquo;{query}&rdquo;</strong> : 'bộ lọc đã chọn'}. Công ty
                  TNHH Lê Trung Thiên nhận chế biến và gia công theo yêu cầu riêng cho
                  đối tác.
                </>
              )}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onContact}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Contact Us' : 'Liên hệ chung'}
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 text-sm font-medium text-[#315C32] bg-white border border-[#D4DEC6] hover:bg-[#F3F7EC] rounded-lg transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'View All Products' : 'Xem tất cả sản phẩm'}
              </button>
            </div>
          </div>
        ) : (
          /* Product Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map(({raw, display, fruitCats}) => (
              <article
                key={raw.id}
                className="group bg-white border border-[#E5E8E0] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(raw)}
                  className="aspect-[4/3] w-full bg-[#F7F8F4] overflow-hidden cursor-pointer block text-left"
                >
                  <ProductVisual
                    imageUrl={display.imageUrl}
                    alt={display.name}
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-5 flex-1 flex flex-col">
                  {/* Unboxed clean metadata (Zero-Pill Discipline) */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E6E60] mb-1.5">
                    <span className="font-medium text-[#315C32]">
                      {fruitCats
                        .map((cat) => translateCategory(cat, lang))
                        .join(', ')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{translateFlavor(display.flavor, lang)}</span>
                  </div>

                  <h3 className="text-lg font-semibold text-[#1A261B] leading-snug mb-2">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(raw)}
                      className="text-left hover:text-[#315C32] transition-colors cursor-pointer"
                    >
                      {display.name}
                    </button>
                  </h3>

                  <p className="text-sm text-[#556457] leading-relaxed line-clamp-2 mb-4">
                    {display.shortDescription}
                  </p>

                  <div className="mt-auto pt-4 border-t border-[#F0F2EC] space-y-3">
                    <div
                      className="text-xs text-[#647366] truncate"
                      title={display.packagingSpecs}
                    >
                      {lang === 'en' ? 'Packaging: ' : 'Quy cách: '}
                      {display.packagingSpecs}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(raw)}
                        className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <span>{lang === 'en' ? 'View Details' : 'Xem chi tiết'}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      {editMode && onEditProduct && (
                        <button
                          type="button"
                          onClick={() => onEditProduct(raw)}
                          className="inline-flex items-center gap-1 px-3 py-2.5 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{lang === 'en' ? 'Edit' : 'Sửa nhanh'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
