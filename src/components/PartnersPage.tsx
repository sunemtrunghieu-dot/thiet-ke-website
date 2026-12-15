import {Building2, Handshake, PackageCheck, Sprout} from 'lucide-react';
import {useLanguage} from '../i18n';
import {WatermarkedImage} from './WatermarkedImage';

interface PartnersPageProps {
  onRequestPartner: (subject: {viTitle: string; enTitle: string}) => void;
}

const PARTNER_MODELS = [
  {
    icon: Building2,
    viTitle: 'Hệ thống Siêu thị & Cửa hàng Đặc sản',
    enTitle: 'Supermarkets & Specialty Retail Chains',
    viDescription:
      'Cung cấp đầy đủ các dòng sản phẩm đóng túi zip 100g–500g và hộp quà biếu với hóa đơn chứng từ, công bố chất lượng và chính sách chiết khấu thương mại linh hoạt.',
    enDescription:
      'Full range of 100g–500g zip pouches and curated gift boxes backed by compliance documentation, lab certificates, and flexible trade discounts.',
    viAction: 'Đăng ký làm đại lý phân phối',
    enAction: 'Apply as a Retail Distributor',
  },
  {
    icon: PackageCheck,
    viTitle: 'Gia công OEM / ODM Nhãn hiệu riêng',
    enTitle: 'Private-Label OEM / ODM Manufacturing',
    viDescription:
      'Nhận sản xuất và đóng gói trái cây sấy dẻo theo công thức độ ngọt, quy cách bao bì và thương hiệu riêng cho doanh nghiệp quà tặng, chuỗi F&B và đơn vị xuất khẩu.',
    enDescription:
      'Custom sweetness formulations, tailored packaging formats, and private-label production for corporate gifting, F&B chains, and export brands.',
    viAction: 'Tư vấn gia công OEM/ODM',
    enAction: 'Inquire About OEM/ODM',
  },
  {
    icon: Sprout,
    viTitle: 'Nhà vườn, Hợp tác xã & Trang trại VietGAP',
    enTitle: 'Orchards, Cooperatives & VietGAP Farms',
    viDescription:
      'Mở rộng mạng lưới thu mua xoài, thanh long, mít, thơm, bưởi, mãng cầu, chanh dây ổn định quanh năm với chính sách bao tiêu minh bạch và thanh toán đúng hẹn.',
    enDescription:
      'Expanding year-round procurement of fresh mango, dragon fruit, jackfruit, pineapple, pomelo, soursop, and passion fruit with transparent offtake pricing.',
    viAction: 'Đề xuất cung ứng nguyên liệu',
    enAction: 'Propose Fresh Fruit Supply',
  },
  {
    icon: Handshake,
    viTitle: 'Đối tác Thương mại & Xuất khẩu',
    enTitle: 'Trading & International Export Partners',
    viDescription:
      'Đóng kiện sỉ 5kg–10kg hút chân không, truy xuất rõ ràng vùng trồng, hỗ trợ mẫu thử (sample) nhanh chóng để đối tác kiểm định chất lượng.',
    enDescription:
      '5kg–10kg vacuum-sealed bulk cartons with clear growing-region traceability and rapid sample dispatch for partner quality evaluation.',
    viAction: 'Yêu cầu mẫu thử & báo giá sỉ',
    enAction: 'Request Samples & Bulk Quote',
  },
];

export function PartnersPage({onRequestPartner}: PartnersPageProps) {
  const {lang} = useLanguage();

  return (
    <div className="bg-white">
      <section className="py-14 lg:py-20 bg-[#FAF9F5] border-b border-[#E7EBE0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
              {lang === 'en'
                ? 'Partner With Le Trung Thien'
                : 'Hợp tác cùng Lê Trung Thiên'}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1A261B] leading-tight">
              {lang === 'en'
                ? 'Building a Sustainable Vietnamese Fruit Value Chain'
                : 'Kết nối chuỗi giá trị nông sản Việt bền vững'}
            </h1>
            <p className="mt-4 text-base text-[#4B5B4D] leading-relaxed">
              {lang === 'en'
                ? 'Le Trung Thien Co., Ltd welcomes collaborations with wholesale distributors, retail chains, corporate gifting companies, and agricultural cooperatives nationwide and abroad.'
                : 'Công ty TNHH Lê Trung Thiên chào đón sự hợp tác từ các nhà phân phối, chuỗi bán lẻ, doanh nghiệp quà tặng và các hợp tác xã trồng trọt trên toàn quốc.'}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {PARTNER_MODELS.map((model) => {
            const Icon = model.icon;
            const title = lang === 'en' ? model.enTitle : model.viTitle;
            return (
              <div
                key={model.viTitle}
                className="p-7 rounded-2xl border border-[#E5E8E0] bg-white flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-[#F2F7EA] text-[#315C32] flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#1A261B]">
                    {title}
                  </h2>
                  <p className="text-sm text-[#4B5B4D] leading-relaxed">
                    {lang === 'en' ? model.enDescription : model.viDescription}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      onRequestPartner({
                        viTitle: model.viTitle,
                        enTitle: model.enTitle,
                      })
                    }
                    className="px-4 py-2.5 text-xs font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors cursor-pointer"
                  >
                    {lang === 'en' ? model.enAction : model.viAction} →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-14 bg-[#FAF9F5] border-t border-[#E7EBE0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
              {lang === 'en'
                ? 'Factory & Supply Capacity'
                : 'Năng lực nhà xưởng & nguyên liệu thực tế'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A261B] leading-snug">
              {lang === 'en'
                ? 'Direct Sourcing, Controlled Drying & Clean Packaging Lines'
                : 'Chủ động vùng nguyên liệu, sấy kiểm soát nhiệt độ & đóng gói đạt chuẩn'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                src: '/assets/aistudio/image_b9306f1c.png',
                viCaption: 'Khu tiếp nhận xoài tươi đầu vào',
                enCaption: 'Fresh Mango Intake',
              },
              {
                src: '/assets/aistudio/image_820519a1.png',
                viCaption: 'Kho nguyên liệu thơm (dứa) tươi quy mô lớn',
                enCaption: 'Bulk Fresh Pineapple Stock',
              },
              {
                src: '/assets/aistudio/image_f963ae3f.png',
                viCaption: 'Dàn khay sấy dẻo inox công nghiệp',
                enCaption: 'Industrial Drying Racks',
              },
              {
                src: '/assets/aistudio/image_3123b564.png',
                viCaption: 'Dây chuyền phân loại & đóng gói thành phẩm',
                enCaption: 'Cleanroom Packaging Floor',
              },
            ].map((item) => (
              <figure
                key={item.src}
                className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F3F5EE] overflow-hidden">
                  <WatermarkedImage
                    src={item.src}
                    alt={lang === 'en' ? item.enCaption : item.viCaption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs font-medium text-[#334134]">
                  {lang === 'en' ? item.enCaption : item.viCaption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
