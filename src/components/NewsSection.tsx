import {ArrowRight, Pencil, Plus, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {SEED_NEWS_ARTICLES} from '../data/seedData';
import {useLanguage, type Language} from '../i18n';
import type {NewsArticle, NewsCategoryId} from '../types';
import {WatermarkedImage} from './WatermarkedImage';

const EN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatArticleDate(ddmmyyyy: string, lang: Language): string {
  if (lang === 'vi') return ddmmyyyy;
  const parts = ddmmyyyy.split('/');
  if (parts.length !== 3) return ddmmyyyy;
  const day = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const year = parts[2];
  if (!Number.isFinite(day) || monthIdx < 0 || monthIdx > 11) {
    return ddmmyyyy;
  }
  return `${EN_MONTHS[monthIdx]} ${day}, ${year}`;
}

export type NewsCategory = 'all' | NewsCategoryId;

export const NEWS_CATEGORY_LABELS: Record<
  NewsCategoryId,
  {vi: string; en: string}
> = {
  events: {vi: 'Sự kiện & Triển lãm', en: 'Events & Exhibitions'},
  science: {vi: 'Khoa học & Chất lượng', en: 'Food Science & QC'},
  market: {vi: 'Thị trường & Xuất khẩu', en: 'Market & Export'},
};

interface NewsSectionProps {
  articles?: NewsArticle[];
  featuredArticleIds?: string[];
  editMode?: boolean;
  onEditArticle?: (article: NewsArticle) => void;
  onCreateArticle?: () => void;
}

export function NewsSection({
  articles,
  featuredArticleIds,
  editMode = false,
  onEditArticle,
  onCreateArticle,
}: NewsSectionProps) {
  const {lang} = useLanguage();
  const [activeCategory, setActiveCategory] = useState<NewsCategory>('all');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(
    null,
  );

  const sourceArticles = useMemo(() => {
    const base = articles && articles.length > 0 ? articles : SEED_NEWS_ARTICLES;
    const published = base.filter((item) => item.isPublished !== false);
    if (featuredArticleIds && featuredArticleIds.length > 0) {
      const byId = new Map(published.map((item) => [item.id, item]));
      const selected: NewsArticle[] = [];
      for (const id of featuredArticleIds) {
        const match = byId.get(id);
        if (match && match.showOnHome !== false) selected.push(match);
      }
      if (selected.length > 0) return selected;
    }
    const homeEligible = published.filter((item) => item.showOnHome !== false);
    return homeEligible.length > 0 ? homeEligible : published;
  }, [articles, featuredArticleIds]);

  useEffect(() => {
    if (!selectedArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedArticle(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedArticle]);

  const categories: Array<{id: NewsCategory; vi: string; en: string}> = [
    {id: 'all', vi: 'Tất cả tin tức', en: 'All News'},
    {id: 'events', vi: 'Sự kiện & Triển lãm', en: 'Events & Exhibitions'},
    {id: 'science', vi: 'Khoa học & Chất lượng', en: 'Food Science & QC'},
    {id: 'market', vi: 'Thị trường & Xuất khẩu', en: 'Market & Export'},
  ];

  const filteredArticles = useMemo(() => {
    if (activeCategory === 'all') return sourceArticles;
    return sourceArticles.filter(
      (item) =>
        item.category === activeCategory ||
        (Array.isArray(item.categories) &&
          item.categories.includes(activeCategory)),
    );
  }, [activeCategory, sourceArticles]);

  const leadArticle = filteredArticles[0] ?? null;
  const secondaryArticles = filteredArticles.slice(1);

  const getCategoryLabel = (cat: NewsCategoryId) => {
    const info = NEWS_CATEGORY_LABELS[cat] || NEWS_CATEGORY_LABELS.events;
    return lang === 'en' ? info.en : info.vi;
  };

  return (
    <section
      id="tin-tuc"
      className="py-16 lg:py-20 bg-white border-b border-[#E7EBE0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-xs font-semibold tracking-wider text-[#315C32]">
                {lang === 'en' ? 'News & Insights' : 'Tin tức & Kiến thức'}
              </p>
              {editMode && onCreateArticle && (
                <button
                  type="button"
                  data-direct-edit-ui="true"
                  onClick={onCreateArticle}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'en' ? 'Add Article' : 'Thêm tin mới'}</span>
                </button>
              )}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
              {lang === 'en'
                ? 'Latest News, Trade Events & Food Technology'
                : 'Tin tức hoạt động, hội chợ & công nghệ chế biến'}
            </h2>
          </div>

          <div
            role="group"
            aria-label={
              lang === 'en' ? 'Filter news by topic' : 'Lọc tin tức theo chủ đề'
            }
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4F6F0] border border-[#E2E6DC] rounded-xl"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#315C32] font-semibold shadow-xs'
                      : 'text-[#556457] hover:text-[#1A261B]'
                  }`}
                >
                  {lang === 'en' ? cat.en : cat.vi}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lead Featured Story */}
        {leadArticle ? (
          <article className="mb-10 bg-[#FAF9F4] border border-[#E5E8E0] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <button
              type="button"
              onClick={() => setSelectedArticle(leadArticle)}
              className="lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[320px] bg-[#EEF1E8] overflow-hidden cursor-pointer block text-left"
            >
              <WatermarkedImage
                src={leadArticle.imageUrl}
                alt={
                  lang === 'en'
                    ? leadArticle.enAlt || leadArticle.enTitle
                    : leadArticle.viAlt || leadArticle.viTitle
                }
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
              />
            </button>

            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6E60] tabular-nums">
                <span className="font-semibold text-[#315C32]">
                  {getCategoryLabel(leadArticle.category)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatArticleDate(leadArticle.date, lang)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {lang === 'en'
                    ? `${leadArticle.readTimeMinutes} min read`
                    : `${leadArticle.readTimeMinutes} phút đọc`}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1A261B] leading-snug">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(leadArticle)}
                  className="text-left hover:text-[#315C32] transition-colors cursor-pointer"
                >
                  {lang === 'en'
                    ? leadArticle.enTitle || leadArticle.viTitle
                    : leadArticle.viTitle}
                </button>
              </h3>

              <p className="text-sm sm:text-base text-[#4B5B4D] leading-relaxed">
                {lang === 'en'
                  ? leadArticle.enExcerpt || leadArticle.viExcerpt
                  : leadArticle.viExcerpt}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(leadArticle)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#315C32] hover:text-[#254726] cursor-pointer"
                >
                  <span>
                    {lang === 'en' ? 'Read full article' : 'Đọc bài viết'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                {editMode && onEditArticle && (
                  <button
                    type="button"
                    data-direct-edit-ui="true"
                    onClick={() => onEditArticle(leadArticle)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" aria-hidden="true" />
                    <span>{lang === 'en' ? 'Edit' : 'Sửa bài'}</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        ) : (
          <div className="p-8 rounded-2xl bg-[#FAF9F4] border border-[#E5E8E0] text-center text-sm text-[#556457]">
            {lang === 'en'
              ? 'No articles available in this topic yet.'
              : 'Chưa có bài viết trong chuyên mục này.'}
          </div>
        )}

        {/* Secondary Stories Grid */}
        {secondaryArticles.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {secondaryArticles.map((article) => (
              <article
                key={article.id}
                className="group bg-white border border-[#E5E8E0] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setSelectedArticle(article)}
                  className="aspect-[4/3] w-full bg-[#F3F5EE] overflow-hidden cursor-pointer block text-left"
                >
                  <WatermarkedImage
                    src={article.imageUrl}
                    alt={
                      lang === 'en'
                        ? article.enAlt || article.enTitle
                        : article.viAlt || article.viTitle
                    }
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#5E6E60] tabular-nums mb-2">
                    <span className="font-medium text-[#315C32]">
                      {getCategoryLabel(article.category)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatArticleDate(article.date, lang)}</span>
                  </div>

                  <h3 className="text-base font-bold text-[#1A261B] leading-snug mb-2">
                    <button
                      type="button"
                      onClick={() => setSelectedArticle(article)}
                      className="text-left hover:text-[#315C32] transition-colors cursor-pointer"
                    >
                      {lang === 'en'
                        ? article.enTitle || article.viTitle
                        : article.viTitle}
                    </button>
                  </h3>

                  <p className="text-sm text-[#556457] leading-relaxed line-clamp-2 mb-4">
                    {lang === 'en'
                      ? article.enExcerpt || article.viExcerpt
                      : article.viExcerpt}
                  </p>

                  <div className="mt-auto pt-3 border-t border-[#F0F2EC] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedArticle(article)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#315C32] hover:underline cursor-pointer"
                    >
                      <span>
                        {lang === 'en' ? 'Read more' : 'Xem chi tiết'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {editMode && onEditArticle && (
                      <button
                        type="button"
                        data-direct-edit-ui="true"
                        onClick={() => onEditArticle(article)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" aria-hidden="true" />
                        <span>{lang === 'en' ? 'Edit' : 'Sửa bài'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="bg-white border border-[#E2E6DC] rounded-2xl max-w-2xl w-full overflow-hidden shadow-xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#F3F5EE]">
              <WatermarkedImage
                src={selectedArticle.imageUrl}
                alt={
                  lang === 'en'
                    ? selectedArticle.enAlt || selectedArticle.enTitle
                    : selectedArticle.viAlt || selectedArticle.viTitle
                }
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                aria-label={lang === 'en' ? 'Close article' : 'Đóng bài viết'}
                className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 text-[#1A261B] hover:bg-white shadow-sm cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6E60] tabular-nums">
                <span className="font-semibold text-[#315C32]">
                  {getCategoryLabel(selectedArticle.category)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatArticleDate(selectedArticle.date, lang)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {lang === 'en'
                    ? `${selectedArticle.readTimeMinutes} min read`
                    : `${selectedArticle.readTimeMinutes} phút đọc`}
                </span>
              </div>

              <h3
                id="news-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold text-[#1A261B] leading-snug"
              >
                {lang === 'en'
                  ? selectedArticle.enTitle || selectedArticle.viTitle
                  : selectedArticle.viTitle}
              </h3>

              <div className="space-y-3 text-sm sm:text-base text-[#465548] leading-relaxed pt-2 border-t border-[#EAEDE4]">
                {(lang === 'en'
                  ? selectedArticle.enBody.length > 0
                    ? selectedArticle.enBody
                    : selectedArticle.viBody
                  : selectedArticle.viBody
                ).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Close Article' : 'Đóng bài viết'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
