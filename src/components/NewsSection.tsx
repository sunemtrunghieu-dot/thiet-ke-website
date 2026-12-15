import {ArrowRight, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {useLanguage, type Language} from '../i18n';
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

export type NewsCategory = 'all' | 'events' | 'science' | 'market';

export interface NewsArticle {
  id: string;
  category: Exclude<NewsCategory, 'all'>;
  viCategoryLabel: string;
  enCategoryLabel: string;
  date: string;
  readTimeMinutes: number;
  image: string;
  viAlt: string;
  enAlt: string;
  viTitle: string;
  enTitle: string;
  viExcerpt: string;
  enExcerpt: string;
  viBody: string[];
  enBody: string[];
}

const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'exhibition-asia-trade',
    category: 'events',
    viCategoryLabel: 'Sự kiện & Triển lãm',
    enCategoryLabel: 'Events & Exhibitions',
    date: '18/05/2025',
    readTimeMinutes: 4,
    image: '/src/assets/images/news_trade_exhibition_1796783275008.jpg',
    viAlt: 'Gian hàng triển lãm giới thiệu trái cây sấy dẻo Việt Nam',
    enAlt: 'International food trade exhibition booth presenting Vietnamese dried fruits',
    viTitle:
      'Kết nối giao thương quốc tế tại các hội chợ thực phẩm châu Á & Việt Nam',
    enTitle:
      'Connecting Global Buyers at Major Asian & Vietnamese Food Trade Exhibitions',
    viExcerpt:
      'Giới thiệu các dòng xoài, chanh dây, vỏ bưởi và thanh long sấy dẻo sản xuất theo tiêu chuẩn xuất khẩu đến đối tác bán lẻ và nhà nhập khẩu quốc tế.',
    enExcerpt:
      'Presenting export-ready soft-dried mango, passion fruit, pomelo peel, and dragon fruit collections to international retail chains and distributors.',
    viBody: [
      'Trong khuôn khổ các triển lãm thực phẩm quốc tế thường niên như THAIFEX – Anuga Asia và VIPREMIUM, đội ngũ Công ty TNHH Lê Trung Thiên đã trực tiếp trưng bày danh mục trái cây sấy dẻo nhiệt đới và giải pháp gia công OEM nhãn hiệu riêng.',
      'Các nhà nhập khẩu từ châu Âu, Nhật Bản, Hàn Quốc và khu vực ASEAN đặc biệt quan tâm đến dòng sản phẩm ít đường bổ sung, giữ được cấu trúc dẻo mềm tự nhiên cùng nguồn nguyên liệu truy xuất rõ ràng từ các vùng trồng trọng điểm tại Việt Nam.',
      'Thông qua đối thoại trực tiếp tại gian hàng, doanh nghiệp tiếp tục mở rộng mạng lưới phân phối bán lẻ và đồng phát triển công thức phù hợp khẩu vị riêng của từng thị trường.',
    ],
    enBody: [
      'At leading annual trade exhibitions including THAIFEX – Anuga Asia and VIPREMIUM, the Le Trung Thien Co., Ltd. team showcased our tropical soft-dried fruit portfolio and private-label OEM manufacturing solutions.',
      'Importers from Europe, Japan, South Korea, and ASEAN expressed strong interest in clean-label, low-sugar formulations that retain natural chewiness and traceable sourcing from key Vietnamese growing regions.',
      'Direct buyer sessions at the booth helped expand wholesale partnerships and initiate custom R&D collaborations tailored to regional taste preferences.',
    ],
  },
  {
    id: 'heat-pump-drying-science',
    category: 'science',
    viCategoryLabel: 'Khoa học & Chất lượng',
    enCategoryLabel: 'Food Science & QC',
    date: '09/04/2025',
    readTimeMinutes: 5,
    image: '/src/assets/images/news_food_science_lab_1796783279166.jpg',
    viAlt: 'Kiểm tra độ ẩm và chất lượng lát xoài sấy dẻo trong phòng thí nghiệm',
    enAlt: 'Food scientist checking dried mango moisture and quality in the lab',
    viTitle:
      'Kiểm soát chất lượng xoài sấy dẻo: Bảo toàn màu sắc và vitamin tự nhiên',
    enTitle:
      'Quality Benchmarks for Soft-Dried Mango: Preserving Natural Color & Nutrients',
    viExcerpt:
      'Quy trình kiểm tra độ ẩm chuẩn 14–18% kết hợp công nghệ sấy lạnh bơm nhiệt giúp lát xoài giữ trọn hương thơm chín tự nhiên và hàm lượng dưỡng chất.',
    enExcerpt:
      'Maintaining target 14–18% moisture alongside low-temperature heat-pump drying locks in ripe tropical aroma, vibrant color, and sensitive vitamins.',
    viBody: [
      'Chất lượng của trái cây sấy dẻo không chỉ nằm ở hương vị mà còn thể hiện qua độ đồng đều về màu sắc, độ ẩm ổn định và khả năng bảo toàn vitamin nhạy cảm với nhiệt.',
      'Xuất phát từ nền tảng nghiên cứu Khoa học & Công nghệ Thực phẩm, đội ngũ kỹ thuật áp dụng quy trình sấy hai giai đoạn: tách nhanh nước tự do ở giai đoạn đầu rồi chuyển sang sấy bơm nhiệt nhiệt độ thấp (25–30°C) để làm khô nhẹ nhàng phần ẩm liên kết.',
      'Trước khi đóng gói, mỗi mẻ thành phẩm đều được kiểm nghiệm cảm quan, đo độ ẩm và sàng lọc kích thước nghiêm ngặt nhằm đảm bảo sự ổn định cho cả kênh bán lẻ lẫn xuất khẩu.',
    ],
    enBody: [
      'Premium soft-dried fruit quality depends on consistent visual color, balanced residual moisture, and protection of heat-sensitive bioactive compounds.',
      'Grounded in Food Science and Technology research, our engineering team applies a two-stage drying curve: initial free-moisture evaporation followed by gentle 25–30°C heat-pump dehumidification.',
      'Prior to sealing, every batch undergoes sensory evaluation, moisture verification, and visual grading to ensure uniform shelf performance for both retail and export partners.',
    ],
  },
  {
    id: 'clean-label-export-trends',
    category: 'market',
    viCategoryLabel: 'Thị trường & Xuất khẩu',
    enCategoryLabel: 'Market & Export',
    date: '26/03/2025',
    readTimeMinutes: 4,
    image: '/src/assets/images/news_export_assortment_1796783291690.jpg',
    viAlt: 'Các dòng trái cây sấy dẻo xuất khẩu và bao bì túi giấy kraft hiện đại',
    enAlt: 'Export-grade tropical dried fruits alongside retail pouches',
    viTitle:
      'Xu hướng thực phẩm nhãn sạch (Clean-Label) và cơ hội cho nông sản Việt',
    enTitle:
      'Clean-Label Snacking Trends & Global Demand for Vietnamese Tropical Fruits',
    viExcerpt:
      'Người tiêu dùng tại Châu Âu và Bắc Mỹ ngày càng ưu tiên các sản phẩm trái cây sấy tự nhiên, minh bạch thành phần và không sử dụng phẩm màu tổng hợp.',
    enExcerpt:
      'Buyers across Europe and North America increasingly favor natural dried fruit snacks with transparent labels and zero synthetic colorants.',
    viBody: [
      'Thị trường đồ ăn nhẹ lành mạnh toàn cầu ghi nhận mức tăng trưởng ổn định đối với các sản phẩm có nguồn gốc thực vật, ít đường bổ sung và minh bạch thông tin bao bì.',
      'Việt Nam sở hữu lợi thế đa dạng trái cây nhiệt đới quanh năm như xoài, thanh long ruột đỏ, mít, chanh dây, thơm và bưởi — nguồn nguyên liệu giàu bản sắc cho cả dòng bán lẻ lẫn nguyên liệu công nghiệp.',
      'Với sự chuẩn bị bài bản về hệ thống chứng nhận quốc tế và năng lực đóng gói linh hoạt từ quy cách sỉ đến túi lẻ, doanh nghiệp Việt có thể tham gia sâu hơn vào chuỗi giá trị thực phẩm toàn cầu.',
    ],
    enBody: [
      'Global healthy-snacking demand continues to shift toward plant-based options with reduced added sugar and straightforward ingredient declarations.',
      'Vietnam offers year-round tropical diversity—from ripe mango and ruby dragon fruit to jackfruit, passion fruit, pineapple, and pomelo—providing distinctive flavor profiles for retail and foodservice buyers.',
      'Backed by internationally audited safety certifications and flexible bulk-to-retail packaging lines, Vietnamese manufacturers are well positioned to serve high-standard export markets.',
    ],
  },
  {
    id: 'sustainable-byproduct-rd',
    category: 'science',
    viCategoryLabel: 'Khoa học & Chất lượng',
    enCategoryLabel: 'Food Science & QC',
    date: '12/02/2025',
    readTimeMinutes: 4,
    image: '/assets/aistudio/image_f963ae3f.png',
    viAlt: 'Khay sấy inox chứa lát xoài vàng trong xưởng chế biến Lê Trung Thiên',
    enAlt: 'Stainless-steel drying racks loaded with golden mango slices in the factory',
    viTitle:
      'Từ dự án nghiên cứu hợp tác Bỉ – Việt Nam đến giải pháp gia tăng giá trị phụ phẩm quả',
    enTitle:
      'From Belgium–Vietnam Research Collaboration to Sustainable Fruit By-Product Innovation',
    viExcerpt:
      'Hành trình biến vỏ bưởi và chanh dây thành sản phẩm dinh dưỡng giá trị cao, góp phần giảm thất thoát sau thu hoạch và tăng thu nhập cho nhà vườn.',
    enExcerpt:
      'Transforming pomelo peel and passion fruit into high-value nutritious snacks while reducing agricultural waste and supporting local farmers.',
    viBody: [
      'Khởi nguồn từ dự án nghiên cứu hợp tác giữa các giảng viên Trường Đại học Nông Lâm TP.HCM và Đại học Ghent (Bỉ) do VLIR-UOS tài trợ, nhóm nghiên cứu đã tập trung tìm lời giải nâng cao giá trị kinh tế cho trái cây Việt Nam.',
      'Thay vì để phần vỏ bưởi giàu tinh dầu và chất xơ bị bỏ phí sau chế biến, công nghệ xử lý phù hợp đã tạo nên dòng vỏ bưởi sấy và chanh dây sấy vừa giữ hương vị đặc trưng vừa thân thiện với sức khỏe.',
      'Định hướng phát triển bền vững này tiếp tục là kim chỉ nam trong mọi hoạt động hợp tác thu mua cùng hợp tác xã và nghiên cứu phát triển sản phẩm mới của công ty.',
    ],
    enBody: [
      'Originated from a joint research initiative between Nong Lam University – Ho Chi Minh City and Ghent University (Belgium) supported by VLIR-UOS, our team focused on adding value to Vietnamese fruit chains.',
      'Rather than letting fiber- and bio-compound-rich fruit parts go unused, tailored processing technology turned dried pomelo peel and passion fruit into our pioneering signature products.',
      'This sustainability commitment continues to guide our sourcing partnerships with local orchards and ongoing new-product R&D.',
    ],
  },
];

export function NewsSection() {
  const {lang} = useLanguage();
  const [activeCategory, setActiveCategory] = useState<NewsCategory>('all');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(
    null,
  );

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
    if (activeCategory === 'all') return NEWS_ARTICLES;
    return NEWS_ARTICLES.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const leadArticle = filteredArticles[0] ?? null;
  const secondaryArticles = filteredArticles.slice(1);

  return (
    <section
      id="tin-tuc"
      className="py-16 lg:py-20 bg-white border-b border-[#E7EBE0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
              {lang === 'en' ? 'News & Insights' : 'Tin tức & Kiến thức'}
            </p>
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
        {leadArticle && (
          <article className="mb-10 bg-[#FAF9F4] border border-[#E5E8E0] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <button
              type="button"
              onClick={() => setSelectedArticle(leadArticle)}
              className="lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[320px] bg-[#EEF1E8] overflow-hidden cursor-pointer block text-left"
            >
              <WatermarkedImage
                src={leadArticle.image}
                alt={lang === 'en' ? leadArticle.enAlt : leadArticle.viAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
              />
            </button>

            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6E60] tabular-nums">
                <span className="font-semibold text-[#315C32]">
                  {lang === 'en'
                    ? leadArticle.enCategoryLabel
                    : leadArticle.viCategoryLabel}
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
                  {lang === 'en' ? leadArticle.enTitle : leadArticle.viTitle}
                </button>
              </h3>

              <p className="text-sm sm:text-base text-[#4B5B4D] leading-relaxed">
                {lang === 'en' ? leadArticle.enExcerpt : leadArticle.viExcerpt}
              </p>

              <div className="pt-2">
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
              </div>
            </div>
          </article>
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
                    src={article.image}
                    alt={lang === 'en' ? article.enAlt : article.viAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#5E6E60] tabular-nums mb-2">
                    <span className="font-medium text-[#315C32]">
                      {lang === 'en'
                        ? article.enCategoryLabel
                        : article.viCategoryLabel}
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
                      {lang === 'en' ? article.enTitle : article.viTitle}
                    </button>
                  </h3>

                  <p className="text-sm text-[#556457] leading-relaxed line-clamp-2 mb-4">
                    {lang === 'en' ? article.enExcerpt : article.viExcerpt}
                  </p>

                  <div className="mt-auto pt-3 border-t border-[#F0F2EC]">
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
                src={selectedArticle.image}
                alt={
                  lang === 'en' ? selectedArticle.enAlt : selectedArticle.viAlt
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
                  {lang === 'en'
                    ? selectedArticle.enCategoryLabel
                    : selectedArticle.viCategoryLabel}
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
                  ? selectedArticle.enTitle
                  : selectedArticle.viTitle}
              </h3>

              <div className="space-y-3 text-sm sm:text-base text-[#465548] leading-relaxed pt-2 border-t border-[#EAEDE4]">
                {(lang === 'en'
                  ? selectedArticle.enBody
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
