import {X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLanguage} from '../i18n';

export interface CertificationItem {
  id: string;
  code: string;
  subCode: string;
  viName: string;
  enName: string;
  viIssuer: string;
  enIssuer: string;
  viScope: string;
  enScope: string;
  viMarkets: string;
  enMarkets: string;
  accentColor: string;
}

const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'brc',
    code: 'BRC',
    subCode: 'FOOD SAFETY',
    viName: 'Tiêu chuẩn Toàn cầu về An toàn Thực phẩm BRCGS',
    enName: 'BRCGS Global Standard for Food Safety',
    viIssuer: 'Đánh giá & chứng nhận bởi SGS',
    enIssuer: 'Audited & Certified by SGS',
    viScope:
      'Kiểm soát nghiêm ngặt quy trình chế biến, vệ sinh nhà xưởng, truy xuất nguồn gốc và an toàn thành phẩm phục vụ các chuỗi bán lẻ quốc tế.',
    enScope:
      'Stringent control over processing hygiene, factory infrastructure, end-to-end traceability, and finished goods safety for global retail chains.',
    viMarkets: 'Châu Âu, Anh Quốc, Bắc Mỹ & Úc',
    enMarkets: 'Europe, United Kingdom, North America & Australia',
    accentColor: '#1E4D2B',
  },
  {
    id: 'ifs',
    code: 'IFS',
    subCode: 'FOOD',
    viName: 'Tiêu chuẩn Thực phẩm Quốc tế IFS Food',
    enName: 'International Featured Standards (IFS Food)',
    viIssuer: 'Đánh giá & chứng nhận bởi SGS',
    enIssuer: 'Audited & Certified by SGS',
    viScope:
      'Đảm bảo chất lượng đồng nhất và tuân thủ quy định an toàn thực phẩm khắt khe của các nhà nhập khẩu và hệ thống siêu thị Châu Âu.',
    enScope:
      'Ensures consistent product quality and strict regulatory compliance required by European importers and major supermarket groups.',
    viMarkets: 'Đức, Pháp, Bỉ & khối EU',
    enMarkets: 'Germany, France, Belgium & European Union',
    accentColor: '#9A2E26',
  },
  {
    id: 'iso22000',
    code: 'ISO',
    subCode: '22000:2018',
    viName: 'Hệ thống Quản lý An toàn Thực phẩm ISO 22000',
    enName: 'ISO 22000 Food Safety Management System',
    viIssuer: 'Chuẩn quản lý chất lượng quốc tế',
    enIssuer: 'International Food Safety Management Standard',
    viScope:
      'Chuẩn hóa toàn bộ chuỗi từ tiếp nhận nguyên liệu tươi, sơ chế, sấy dẻo đến đóng gói và vận chuyển phân phối.',
    enScope:
      'Standardizes the complete value chain from fresh fruit intake, preparation, and low-temperature drying to sealed packaging and dispatch.',
    viMarkets: 'Thị trường nội địa & xuất khẩu toàn cầu',
    enMarkets: 'Domestic & Global Export Markets',
    accentColor: '#1F4E78',
  },
  {
    id: 'haccp',
    code: 'HACCP',
    subCode: 'CERTIFIED',
    viName: 'Phân tích Mối nguy và Điểm Kiểm soát Tới hạn',
    enName: 'Hazard Analysis & Critical Control Points',
    viIssuer: 'Kiểm soát an toàn thực phẩm phòng ngừa',
    enIssuer: 'Preventive Food Safety Control System',
    viScope:
      'Nhận diện, đánh giá và kiểm soát chặt chẽ mọi điểm kiểm soát tới hạn về sinh học, hóa học và vật lý trong từng mẻ sản xuất.',
    enScope:
      'Identifies, evaluates, and monitors biological, chemical, and physical critical control points across every production batch.',
    viMarkets: 'Việt Nam, Châu Á & Quốc tế',
    enMarkets: 'Vietnam, Asia-Pacific & Worldwide',
    accentColor: '#2B5B3F',
  },
  {
    id: 'gmp',
    code: 'GMP',
    subCode: 'CERTIFIED',
    viName: 'Thực hành Sản xuất Tốt GMP (Good Manufacturing Practice)',
    enName: 'Good Manufacturing Practice (GMP)',
    viIssuer: 'Chuẩn thực hành sản xuất thực phẩm an toàn',
    enIssuer: 'Certified Food Manufacturing Standard',
    viScope:
      'Kiểm soát toàn diện điều kiện nhà xưởng, thiết bị, vệ sinh cá nhân và quy trình thao tác chuẩn nhằm đảm bảo mỗi lô sản phẩm đều đạt chất lượng ổn định.',
    enScope:
      'Comprehensive control over facility design, equipment sanitation, personnel hygiene, and standard operating procedures for consistently safe batches.',
    viMarkets: 'Việt Nam, Châu Á & xuất khẩu quốc tế',
    enMarkets: 'Vietnam, Asia-Pacific & Global Export Markets',
    accentColor: '#1E8A3E',
  },
  {
    id: 'kosher',
    code: 'KOSHER',
    subCode: 'CERTIFIED',
    viName: 'Chứng nhận Thực phẩm Kosher (cRc)',
    enName: 'Kosher Dietary Certification (cRc)',
    viIssuer: 'Kiểm định chuẩn thực phẩm Kosher quốc tế',
    enIssuer: 'International Kosher Supervision Standard',
    viScope:
      'Kiểm soát độ tinh khiết của thành phần trái cây và thiết bị chế biến nhằm đáp ứng yêu cầu thực phẩm Kosher toàn cầu.',
    enScope:
      'Strict verification of fruit ingredient purity and equipment compliance meeting international Kosher standards.',
    viMarkets: 'Hoa Kỳ, Châu Âu & cộng đồng tiêu dùng toàn cầu',
    enMarkets: 'United States, Europe & Global Specialty Retail',
    accentColor: '#2E435B',
  },
  {
    id: 'fda',
    code: 'FDA',
    subCode: 'APPROVED',
    viName: 'Đăng ký Cơ sở Thực phẩm FDA Hoa Kỳ',
    enName: 'U.S. FDA Food Facility Registration',
    viIssuer: 'Cục Quản lý Thực phẩm & Dược phẩm Hoa Kỳ',
    enIssuer: 'U.S. Food and Drug Administration',
    viScope:
      'Đáp ứng đầy đủ yêu cầu đăng ký cơ sở sản xuất và quy chuẩn ghi nhãn, an toàn thực phẩm khi thông quan vào thị trường Hoa Kỳ.',
    enScope:
      'Meets facility registration, food defense, and safety requirements for compliant commercial entry into the United States market.',
    viMarkets: 'Hoa Kỳ & Bắc Mỹ',
    enMarkets: 'United States & North America',
    accentColor: '#6EA82F',
  },
  {
    id: 'smeta',
    code: 'SMETA',
    subCode: '4 PILLARS',
    viName: 'Kiểm toán Đạo đức Kinh doanh & Chuỗi Cung ứng SMETA',
    enName: 'Sedex Members Ethical Trade Audit (SMETA)',
    viIssuer: 'Tiêu chuẩn 4 trụ cột về lao động & bền vững',
    enIssuer: '4-Pillar Ethical & Sustainable Supply Audit',
    viScope:
      'Cam kết tiêu chuẩn lao động công bằng, an toàn sức khỏe nghề nghiệp, bảo vệ môi trường và minh bạch đạo đức kinh doanh.',
    enScope:
      'Demonstrates fair labor standards, workplace health and safety, environmental stewardship, and transparent business ethics.',
    viMarkets: 'Các tập đoàn bán lẻ toàn cầu & đối tác ESG',
    enMarkets: 'Global Retail Partners & ESG Supply Chains',
    accentColor: '#3A6B35',
  },
  {
    id: 'halal',
    code: 'HALAL',
    subCode: 'CERTIFIED',
    viName: 'Chứng nhận Thực phẩm Halal',
    enName: 'Halal Food Certification',
    viIssuer: 'Phù hợp tiêu chuẩn cộng đồng Hồi giáo',
    enIssuer: 'Compliant with Islamic Dietary Standards',
    viScope:
      'Bảo chứng nguyên liệu thuần khiết, dây chuyền tách biệt và quy trình chế biến đạt chuẩn Halal cho các quốc gia Hồi giáo.',
    enScope:
      'Verifies pure botanical ingredients, clean segregated processing lines, and Halal-compliant handling for Muslim-majority markets.',
    viMarkets: 'Malaysia, Indonesia, Trung Đông & Đông Nam Á',
    enMarkets: 'Malaysia, Indonesia, Middle East & ASEAN',
    accentColor: '#1E6B47',
  },
];

function CertificateSeal({cert}: {cert: CertificationItem}) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="w-20 h-20 sm:w-24 sm:h-24 mx-auto"
    >
      {/* Outer institutional seal ring */}
      <circle
        cx="60"
        cy="60"
        r="54"
        fill="#FFFFFF"
        stroke={cert.accentColor}
        strokeWidth="2.2"
      />
      <circle
        cx="60"
        cy="60"
        r="47"
        fill="none"
        stroke={cert.accentColor}
        strokeWidth="0.9"
        strokeDasharray="3 3"
        opacity="0.65"
      />
      {/* Top botanical arch motif */}
      <path
        d="M44 26 Q60 18 76 26"
        fill="none"
        stroke="#8DBF45"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <text
        x="60"
        y="61"
        textAnchor="middle"
        fill={cert.accentColor}
        fontSize={cert.code.length > 5 ? '17' : cert.code.length > 3 ? '20' : '24'}
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="0.04em"
      >
        {cert.code}
      </text>
      <text
        x="60"
        y="78"
        textAnchor="middle"
        fill="#516053"
        fontSize="8.5"
        fontWeight="600"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="0.08em"
      >
        {cert.subCode}
      </text>
      {/* Bottom verification rule */}
      <line
        x1="36"
        y1="88"
        x2="84"
        y2="88"
        stroke="#DCE3D1"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function CertificationsSection() {
  const {lang} = useLanguage();
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(
    null,
  );

  useEffect(() => {
    if (!selectedCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCert(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCert]);

  return (
    <section
      id="chung-chi"
      className="py-14 lg:py-18 bg-white border-b border-[#E7EBE0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
              {lang === 'en'
                ? 'Factory Quality & Compliance'
                : 'Hệ thống chứng nhận quốc tế'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
              {lang === 'en'
                ? 'Our Certifications'
                : 'Các chứng chỉ chất lượng & an toàn thực phẩm'}
            </h2>
          </div>
          <p className="text-sm text-[#556457] max-w-md leading-relaxed">
            {lang === 'en'
              ? 'International food safety, traceability, and ethical manufacturing standards supporting export across Europe, North America, Asia, and Australia.'
              : 'Đáp ứng các tiêu chuẩn khắt khe về an toàn thực phẩm, truy xuất nguồn gốc và đạo đức chuỗi cung ứng phục vụ thị trường Việt Nam và xuất khẩu.'}
          </p>
        </div>

        <div className="bg-white border border-[#E5E8E0] rounded-2xl px-2 py-4 sm:px-4 sm:py-6 overflow-x-auto">
          <div className="relative min-w-[680px] w-full">
            <img
              src="/assets/aistudio/image_09d72887.png"
              alt={
                lang === 'en'
                  ? 'BRC Food, IFS Food, ISO 22000, HACCP, GMP, cRc Kosher, FDA, SMETA, and Halal certifications'
                  : 'Các chứng chỉ BRC Food, IFS Food, ISO 22000, HACCP, GMP, cRc Kosher, FDA, SMETA và Halal'
              }
              className="w-full h-auto block select-none"
            />
            <div className="absolute inset-y-0 left-[3.5%] right-[3.5%] grid grid-cols-9">
              {CERTIFICATIONS.map((cert) => (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => setSelectedCert(cert)}
                  aria-label={lang === 'en' ? cert.enName : cert.viName}
                  title={lang === 'en' ? cert.enName : cert.viName}
                  className="h-full w-full rounded-xl hover:bg-[#A7D65E]/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8DBF45] transition-colors cursor-pointer"
                />
              ))}
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-[#647366]">
          {lang === 'en'
            ? 'Click any certification badge above to view details.'
            : 'Nhấn vào từng chứng chỉ ở trên để xem chi tiết.'}
        </p>
      </div>

      {/* Certificate Detail Modal */}
      {selectedCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="bg-white border border-[#E2E6DC] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="shrink-0">
                  <CertificateSeal cert={selectedCert} />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#315C32] mb-1">
                    {lang === 'en'
                      ? selectedCert.enIssuer
                      : selectedCert.viIssuer}
                  </div>
                  <h3
                    id="cert-modal-title"
                    className="font-display text-xl font-bold text-[#1A261B] leading-snug"
                  >
                    {lang === 'en' ? selectedCert.enName : selectedCert.viName}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label={lang === 'en' ? 'Close dialog' : 'Đóng cửa sổ'}
                className="p-2 rounded-lg text-[#5A695C] hover:text-[#1A261B] hover:bg-[#F3F6EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#465548] leading-relaxed border-t border-[#EAEDE4] pt-4">
              <p>
                {lang === 'en' ? selectedCert.enScope : selectedCert.viScope}
              </p>
              <div className="bg-[#FAFBF7] border border-[#E5E8E0] rounded-xl p-3.5 text-xs">
                <span className="font-semibold text-[#1A261B]">
                  {lang === 'en'
                    ? 'Target Markets: '
                    : 'Thị trường áp dụng: '}
                </span>
                <span className="text-[#4B5B4D]">
                  {lang === 'en'
                    ? selectedCert.enMarkets
                    : selectedCert.viMarkets}
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Close' : 'Đóng'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
