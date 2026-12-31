import {ArrowLeft, ArrowRight, Pencil, Plus, Search, X} from 'lucide-react';
import {useMemo, useRef, useState} from 'react';
import {
  getLocalizedProduct,
  translateCategory,
  translateFlavor,
  useLanguage,
} from '../i18n';
import type {Product} from '../types';
import {
  getProductFruitCategories,
  getProductLineLabel,
  getProductLines,
  groupProductsByLine,
  normalizeProductText,
  type ProductLineId,
} from '../utils/productGroups';
import {ProductVisual} from './ProductVisual';

interface HomeGroupedProductsProps {
  products: Product[];
  loading: boolean;
  onSelectProduct: (product: Product) => void;
  onOpenGroup?: (lineId: ProductLineId) => void;
  onViewAllProducts: () => void;
  onContact: () => void;
  editMode?: boolean;
  onEditProduct?: (product: Product) => void;
  onCreateProduct?: () => void;
  productLineOrder?: ProductLineId[];
  totalCatalogCount?: number;
}

function GroupCollage({
  images,
  altPrefix,
}: {
  images: Array<{url: string; alt: string}>;
  altPrefix: string;
}) {
  const shown = images.slice(0, 4);

  if (shown.length === 0) {
    return (
      <div className="w-full h-full bg-[#F4F6F0] flex items-center justify-center">
        <ProductVisual imageUrl="botanical:default" alt={altPrefix} />
      </div>
    );
  }

  if (shown.length === 1) {
    return (
      <div className="w-full h-full bg-[#F7F8F4] overflow-hidden">
        <ProductVisual
          imageUrl={shown[0].url}
          alt={shown[0].alt}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (shown.length === 2) {
    return (
      <div className="grid grid-cols-2 gap-1 w-full h-full bg-white">
        {shown.map((img, idx) => (
          <div
            key={`${img.url}-${idx}`}
            className="w-full h-full bg-[#F7F8F4] overflow-hidden"
          >
            <ProductVisual
              imageUrl={img.url}
              alt={img.alt}
              className="transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        ))}
      </div>
    );
  }

  if (shown.length === 3) {
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-1 w-full h-full bg-white">
        <div className="row-span-2 w-full h-full bg-[#F7F8F4] overflow-hidden">
          <ProductVisual
            imageUrl={shown[0].url}
            alt={shown[0].alt}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        {shown.slice(1, 3).map((img, idx) => (
          <div
            key={`${img.url}-${idx}`}
            className="w-full h-full bg-[#F7F8F4] overflow-hidden"
          >
            <ProductVisual
              imageUrl={img.url}
              alt={img.alt}
              className="transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 grid-rows-2 gap-1 w-full h-full bg-white">
      {shown.map((img, idx) => (
        <div
          key={`${img.url}-${idx}`}
          className="w-full h-full bg-[#F7F8F4] overflow-hidden"
        >
          <ProductVisual
            imageUrl={img.url}
            alt={img.alt}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      ))}
    </div>
  );
}

export function HomeGroupedProducts({
  products,
  loading,
  onSelectProduct,
  onOpenGroup,
  onViewAllProducts,
  onContact,
  editMode = false,
  onEditProduct,
  onCreateProduct,
  productLineOrder,
  totalCatalogCount,
}: HomeGroupedProductsProps) {
  const {lang} = useLanguage();
  const [activeGroupId, setActiveGroupId] = useState<ProductLineId | null>(null);
  const [query, setQuery] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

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

  const groups = useMemo(
    () => groupProductsByLine(products, productLineOrder),
    [products, productLineOrder],
  );

  const activeGroup = useMemo(
    () => groups.find((g) => g.meta.id === activeGroupId) ?? null,
    [groups, activeGroupId],
  );

  const normQuery = useMemo(() => normalizeProductText(query.trim()), [query]);

  const searchResults = useMemo(() => {
    if (!normQuery) return [];
    return localizedProducts.filter(({raw, en, lineIds, fruitCats}) => {
      const lineText = lineIds
        .map(
          (id) =>
            `${getProductLineLabel(id, 'vi')} ${getProductLineLabel(id, 'en')}`,
        )
        .join(' ');
      const fruitText = fruitCats
        .map((cat) => `${cat} ${translateCategory(cat, 'en')}`)
        .join(' ');
      const hay = normalizeProductText(
        `${raw.name} ${fruitText} ${raw.flavor} ${raw.shortDescription} ${raw.ingredients} ${en.name} ${en.shortDescription} ${translateFlavor(raw.flavor, 'en')} ${lineText}`,
      );
      return hay.includes(normQuery);
    });
  }, [localizedProducts, normQuery]);

  const activeGroupItems = useMemo(() => {
    if (!activeGroupId) return [];
    return localizedProducts.filter((item) =>
      item.lineIds.includes(activeGroupId),
    );
  }, [localizedProducts, activeGroupId]);

  const handleOpenGroup = (lineId: ProductLineId) => {
    setQuery('');
    setSuggestionsOpen(false);
    if (onOpenGroup) {
      onOpenGroup(lineId);
      return;
    }
    setActiveGroupId(lineId);
    sectionRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const handleBackToGroups = () => {
    setActiveGroupId(null);
    setQuery('');
    setSuggestionsOpen(false);
  };

  const gridColsClass =
    groups.length === 1
      ? 'grid-cols-1 max-w-xl mx-auto'
      : groups.length === 3
        ? 'grid-cols-1 md:grid-cols-3'
        : groups.length >= 5
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-1 md:grid-cols-2';

  const showingSearch = normQuery.length > 0;
  const displayedItems = showingSearch ? searchResults : activeGroupItems;

  return (
    <section
      id="tim-kiem-san-pham"
      ref={sectionRef}
      className="py-16 lg:py-20 bg-white scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading + Compact Smart Search */}
        <div className="max-w-3xl mx-auto text-center mb-10">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-3">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] text-balance">
              {lang === 'en'
                ? 'Explore by Product Line'
                : 'Khám phá theo dòng sản phẩm'}
            </h2>
            {editMode && onCreateProduct && (
              <button
                type="button"
                data-direct-edit-ui="true"
                onClick={onCreateProduct}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Add Product' : 'Thêm sản phẩm'}</span>
              </button>
            )}
          </div>
          <p className="text-base text-[#526054] mb-7">
            {lang === 'en'
              ? 'Products are grouped into focused lines — low sugar, no sugar added, chocolate-dipped, chili & salt, oil-free crispy baked, and fruit bars — for faster browsing.'
              : 'Sản phẩm được gộp gọn theo từng dòng: ít đường, không đường, nhúng sô-cô-la, muối ớt, sấy giòn và thanh bar để bạn dễ chọn xem theo nhu cầu.'}
          </p>

          {/* Smart Search Input */}
          <div
            className="relative text-left"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setSuggestionsOpen(false);
              }
            }}
          >
            <div className="flex items-center bg-[#FAFBF8] border-2 border-[#D4DFC5] focus-within:border-[#8DBF45] focus-within:bg-white rounded-xl px-4 py-1.5 transition-colors duration-150">
              <Search
                className="w-5 h-5 text-[#315C32] shrink-0 mr-3"
                aria-hidden="true"
              />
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
                    ? 'Search any fruit, flavor, or chocolate-dipped SKU...'
                    : 'Tìm nhanh xoài, thanh long, sô-cô-la, không đường...'
                }
                aria-label={
                  lang === 'en' ? 'Search products' : 'Tìm kiếm sản phẩm'
                }
                className="w-full py-2 bg-transparent text-sm sm:text-base text-[#1A261B] placeholder:text-[#748276] focus:outline-none"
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

            {suggestionsOpen && normQuery.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#DCE3D2] rounded-xl shadow-lg z-30 overflow-hidden">
                {searchResults.length > 0 ? (
                  <ul
                    role="listbox"
                    aria-label={
                      lang === 'en' ? 'Product suggestions' : 'Gợi ý sản phẩm'
                    }
                  >
                    {searchResults.slice(0, 6).map(({raw, display, lineIds, fruitCats}) => (
                      <li
                        key={raw.id}
                        className="border-b border-[#F1F3ED] last:border-b-0"
                      >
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
                              <ProductVisual
                                imageUrl={display.imageUrl}
                                alt={display.name}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#1A261B] truncate">
                                {display.name}
                              </div>
                              <div className="text-xs text-[#647366] truncate">
                                {lineIds
                                  .map((id) => getProductLineLabel(id, lang, true))
                                  .join(' · ')}{' '}
                                ·{' '}
                                {fruitCats
                                  .map((cat) => translateCategory(cat, lang))
                                  .join(', ')}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-medium text-[#315C32] whitespace-nowrap shrink-0">
                            {lang === 'en' ? 'View →' : 'Xem →'}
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

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="border border-[#E6E9E0] rounded-2xl overflow-hidden bg-white animate-pulse"
              >
                <div className="aspect-[16/10] bg-[#F2F4EE]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-24 bg-[#EAEDE5] rounded" />
                  <div className="h-6 w-2/3 bg-[#EAEDE5] rounded" />
                  <div className="h-4 w-full bg-[#F2F4EE] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : !showingSearch && !activeGroup ? (
          /* Default Homepage View: Clean Grouped Collection Cards */
          <>
            <div className={`grid ${gridColsClass} gap-7`}>
              {groups.map((group) => {
                const localizedItems = group.items.map((raw) =>
                  getLocalizedProduct(raw, lang),
                );
                const collageImages = localizedItems.slice(0, 4).map((p) => ({
                  url: p.imageUrl,
                  alt: p.name,
                }));
                const previewCategories = Array.from(
                  new Set(
                    group.items.flatMap((raw) =>
                      getProductFruitCategories(raw).map((cat) =>
                        translateCategory(cat, lang),
                      ),
                    ),
                  ),
                );
                const previewSummary =
                  previewCategories.length > 5
                    ? `${previewCategories.slice(0, 5).join(', ')}...`
                    : previewCategories.join(', ');

                const groupTitle =
                  lang === 'en' ? group.meta.titleEn : group.meta.titleVi;
                const groupDesc =
                  lang === 'en'
                    ? group.meta.descriptionEn
                    : group.meta.descriptionVi;

                return (
                  <article
                    key={group.meta.id}
                    className="group bg-white border border-[#E5E8E0] rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenGroup(group.meta.id)}
                      className="aspect-[16/10] w-full overflow-hidden bg-[#F7F8F4] border-b border-[#EAEDE4] cursor-pointer block text-left"
                      aria-label={groupTitle}
                    >
                      <GroupCollage
                        images={collageImages}
                        altPrefix={groupTitle}
                      />
                    </button>

                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-xs text-[#5E6E60] mb-2 tabular-nums">
                        <span className="font-semibold text-[#315C32]">
                          {getProductLineLabel(group.meta.id, lang, true)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {lang === 'en'
                            ? `${group.items.length} products`
                            : `${group.items.length} sản phẩm`}
                        </span>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1A261B] leading-snug mb-2">
                        <button
                          type="button"
                          onClick={() => handleOpenGroup(group.meta.id)}
                          className="text-left hover:text-[#315C32] transition-colors cursor-pointer"
                        >
                          {groupTitle}
                        </button>
                      </h3>

                      <p className="text-sm text-[#556457] leading-relaxed mb-3 line-clamp-2">
                        {groupDesc}
                      </p>

                      {previewSummary && (
                        <p className="text-xs text-[#6B7A6D] mb-5">
                          {lang === 'en' ? 'Includes: ' : 'Gồm: '}
                          {previewSummary}
                        </p>
                      )}

                      <div className="mt-auto pt-4 border-t border-[#F0F2EC] flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleOpenGroup(group.meta.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>
                            {lang === 'en'
                              ? 'Browse line'
                              : 'Xem nhóm sản phẩm'}
                          </span>
                          <ArrowRight
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </button>
                        <span className="text-xs text-[#5E6E60] tabular-nums whitespace-nowrap">
                          {group.items.length}{' '}
                          {lang === 'en' ? 'SKUs' : 'loại'}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onViewAllProducts}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#315C32] bg-[#F4F8EE] hover:bg-[#E7F0DA] border border-[#CFE0B8] rounded-xl transition-colors whitespace-nowrap cursor-pointer tabular-nums"
              >
                <span>
                  {lang === 'en'
                    ? `View Full Catalog (${totalCatalogCount ?? products.length} products)`
                    : `Xem toàn bộ danh mục (${totalCatalogCount ?? products.length} sản phẩm)`}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          /* Expanded Group View or Active Search Results */
          <div>
            {/* Segmented Group Navigation Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-5 border-b border-[#EAEDE4]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleBackToGroups}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#315C32] bg-[#F4F8EE] hover:bg-[#E7F0DA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'en' ? 'All Lines' : 'Tất cả nhóm'}
                  </span>
                </button>

                {groups.map((group) => {
                  const isActive =
                    !showingSearch && activeGroupId === group.meta.id;
                  return (
                    <button
                      key={group.meta.id}
                      type="button"
                      onClick={() => handleOpenGroup(group.meta.id)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                        isActive
                          ? 'bg-[#315C32] text-white font-semibold'
                          : 'bg-[#F5F7F2] text-[#415042] hover:bg-[#EAF1DF]'
                      }`}
                    >
                      {getProductLineLabel(group.meta.id, lang, true)} (
                      {group.items.length})
                    </button>
                  );
                })}
              </div>

              <div className="text-xs text-[#5E6D5F] tabular-nums">
                {showingSearch ? (
                  <>
                    {lang === 'en' ? 'Found ' : 'Tìm thấy '}
                    <strong className="text-[#1A261B]">
                      {displayedItems.length}
                    </strong>{' '}
                    {lang === 'en' ? 'products' : 'sản phẩm'}
                  </>
                ) : (
                  <>
                    <strong className="text-[#1A261B]">
                      {activeGroup
                        ? lang === 'en'
                          ? activeGroup.meta.titleEn
                          : activeGroup.meta.titleVi
                        : ''}
                    </strong>{' '}
                    · {displayedItems.length}{' '}
                    {lang === 'en' ? 'products' : 'sản phẩm'}
                  </>
                )}
              </div>
            </div>

            {displayedItems.length === 0 ? (
              <div className="max-w-xl mx-auto py-14 px-6 text-center bg-[#FAFBF7] border border-[#E3E8DA] rounded-2xl">
                <h3 className="font-display text-2xl font-bold text-[#1A261B] mb-2">
                  {lang === 'en'
                    ? 'No matching products found'
                    : 'Chưa tìm thấy sản phẩm phù hợp'}
                </h3>
                <p className="text-sm text-[#556457] leading-relaxed mb-6">
                  {lang === 'en'
                    ? `No products matched "${query}".`
                    : `Không tìm thấy sản phẩm nào khớp với "${query}".`}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleBackToGroups}
                    className="px-5 py-2.5 text-sm font-medium text-[#315C32] bg-white border border-[#D4DEC6] hover:bg-[#F3F7EC] rounded-lg transition-colors cursor-pointer"
                  >
                    {lang === 'en'
                      ? 'Back to Product Lines'
                      : 'Quay lại các nhóm sản phẩm'}
                  </button>
                  <button
                    type="button"
                    onClick={onContact}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors cursor-pointer"
                  >
                    {lang === 'en' ? 'Contact Us' : 'Liên hệ tư vấn'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {displayedItems.map(({raw, display, lineIds, fruitCats}) => (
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
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E6E60] mb-1.5">
                        <span className="font-medium text-[#315C32]">
                          {lineIds
                            .map((id) => getProductLineLabel(id, lang, true))
                            .join(' · ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {fruitCats
                            .map((cat) => translateCategory(cat, lang))
                            .join(', ')}
                        </span>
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

                      <div className="mt-auto pt-4 border-t border-[#F0F2EC] flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(raw)}
                          className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <span>
                            {lang === 'en' ? 'View Details' : 'Xem chi tiết'}
                          </span>
                          <ArrowRight
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </button>
                        {editMode && onEditProduct && (
                          <button
                            type="button"
                            data-direct-edit-ui="true"
                            onClick={() => onEditProduct(raw)}
                            className="inline-flex items-center gap-1 px-3 py-2.5 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Pencil
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>{lang === 'en' ? 'Edit' : 'Sửa nhanh'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleBackToGroups}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-[#315C32] bg-white border border-[#CFE0B8] hover:bg-[#F4F8EE] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>
                  {lang === 'en'
                    ? 'Back to Product Lines'
                    : 'Thu gọn về nhóm sản phẩm'}
                </span>
              </button>
              <button
                type="button"
                onClick={onViewAllProducts}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-xl transition-colors whitespace-nowrap cursor-pointer tabular-nums"
              >
                <span>
                  {lang === 'en'
                    ? `Full Catalog (${products.length})`
                    : `Toàn bộ danh mục (${products.length})`}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
