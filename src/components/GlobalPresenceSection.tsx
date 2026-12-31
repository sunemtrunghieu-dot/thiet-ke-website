import {Globe2} from 'lucide-react';
import {useLanguage} from '../i18n';

const KEY_REGIONS = [
  {
    id: 'europe',
    viTitle: 'Châu Âu',
    enTitle: 'Europe',
    viDetail: 'Châu Âu (EU)',
    enDetail: 'European Union (EU)',
  },
  {
    id: 'americas',
    viTitle: 'Châu Mỹ',
    enTitle: 'The Americas',
    viDetail: 'Bắc Mỹ & Hoa Kỳ',
    enDetail: 'North America & United States',
  },
  {
    id: 'asia-pacific',
    viTitle: 'Châu Á & Khu vực khác',
    enTitle: 'Asia-Pacific & Middle East',
    viDetail: 'Hàn Quốc, Thái Lan, Singapore, Úc & Trung Đông',
    enDetail: 'South Korea, Thailand, Singapore, Australia & Middle East',
  },
];

export function GlobalPresenceSection() {
  const {lang} = useLanguage();

  return (
    <section
      id="hien-dien-toan-cau"
      className="py-14 lg:py-20 bg-[#F6FAF6] border-b border-[#DCE6DA]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 lg:mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#315C32] mb-2">
              <Globe2 className="w-3.5 h-3.5 text-[#5D8E3E]" aria-hidden="true" />
              <span>
                {lang === 'en' ? 'Export Network' : 'Mạng lưới xuất khẩu'}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
              {lang === 'en' ? 'Global Presence' : 'Hiện diện toàn cầu'}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#465548] max-w-xl leading-relaxed">
            {lang === 'en'
              ? 'Exporting to multiple countries across five continents, with a strong presence in Europe, the Americas, and Asia.'
              : 'Xuất khẩu nhiều quốc gia trên năm châu lục, với sự hiện diện mạnh mẽ tại châu Âu, Châu Mỹ và Châu Á'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F6FAF6] border border-[#DCE6DA] overflow-hidden">
          <div className="overflow-x-auto">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_e74cf788de474d81_4af6ebd9.png"
              alt={
                lang === 'en'
                  ? 'Le Trung Thien global export map from Vietnam to North America, United States, Europe (EU), Middle East, South Korea, Thailand, Singapore, and Australia'
                  : 'Bản đồ hiện diện toàn cầu và các tuyến xuất khẩu từ Việt Nam sang Bắc Mỹ, Mỹ, Châu Âu (EU), Trung Đông, Hàn Quốc, Thái Lan, Singapore và Úc'
              }
              className="w-full min-w-[680px] h-auto block select-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mt-8 pt-6 border-t border-[#DCE6DA]">
          {KEY_REGIONS.map((region) => (
            <div key={region.id} className="space-y-1">
              <h3 className="font-display text-base sm:text-lg font-semibold text-[#1A261B]">
                {lang === 'en' ? region.enTitle : region.viTitle}
              </h3>
              <p className="text-sm text-[#4F6051] leading-relaxed">
                {lang === 'en' ? region.enDetail : region.viDetail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
