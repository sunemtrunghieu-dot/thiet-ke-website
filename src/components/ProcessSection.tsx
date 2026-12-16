import {useLanguage} from '../i18n';
import {WatermarkedImage} from './WatermarkedImage';

interface ProcessSectionProps {
  compact?: boolean;
}

const PROCESS_STEPS = [
  {
    step: '01',
    viTitle: 'Lựa chọn nguồn nguyên liệu trái cây tươi',
    enTitle: 'Selecting Fresh Orchard Ingredients',
    viDescription:
      'Thu hoạch trực tiếp từ các nhà vườn và hợp tác xã liên kết tại Đồng bằng Sông Cửu Long, Bình Thuận và Tây Nguyên khi trái cây đạt độ chín và độ ngọt tự nhiên tối ưu.',
    enDescription:
      'Harvested directly from partner farms and cooperatives in the Mekong Delta, Binh Thuan, and the Central Highlands at optimal ripeness and natural Brix sweetness.',
    image: '/src/assets/images/hero_le_trung_thien_1796193456495.jpg',
    viAlt: 'Nguồn nguyên liệu trái cây nhiệt đới tươi Việt Nam',
    enAlt: 'Fresh Vietnamese tropical fruit raw materials',
  },
  {
    step: '02',
    viTitle: 'Kiểm tra chất lượng và sơ chế',
    enTitle: 'Quality Inspection & Preparation',
    viDescription:
      'Phân loại kích cỡ, rửa sạch nhiều tầng bằng nước đạt chuẩn, gọt vỏ và cắt lát đồng đều trong khu vực sơ chế khép kín đảm bảo vệ sinh an toàn thực phẩm.',
    enDescription:
      'Graded by size, multi-stage washed with purified water, peeled, and precision-sliced in an enclosed food-safe preparation facility.',
    image: '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
    viAlt: 'Phân loại và cắt lát trái cây chuẩn đồng đều',
    enAlt: 'Uniform fruit grading and slicing',
  },
  {
    step: '03',
    viTitle: 'Chế biến và sấy dẻo',
    enTitle: 'Cold-Drying & Processing',
    viDescription:
      'Ứng dụng công nghệ sấy lạnh tuần hoàn ở nhiệt độ kiểm soát nghiêm ngặt giúp hơi ẩm thoát ra từ từ, bảo toàn màu sắc tự nhiên, vitamin và độ mềm dẻo đặc trưng.',
    enDescription:
      'Closed-loop low-temperature cold drying gently removes moisture while locking in natural color, vitamins, and signature chewy tenderness.',
    image: '/src/assets/images/about_factory_production_1796193457663.jpg',
    viAlt: 'Hệ thống khay sấy dẻo inox trong nhà máy chế biến',
    enAlt: 'Stainless-steel drying trays inside the processing plant',
  },
  {
    step: '04',
    viTitle: 'Kiểm tra thành phẩm',
    enTitle: 'Finished Product QC',
    viDescription:
      'Đội ngũ QC đo độ ẩm tiêu chuẩn (14–18%), kiểm tra cảm quan hương vị, độ dẻo từng mẻ hàng và loại bỏ các lát không đạt chuẩn hình thức trước khi đóng gói.',
    enDescription:
      'Our QC team verifies 14–18% target moisture, sensory aroma, chewiness for every batch, and screens out imperfect pieces prior to packaging.',
    image: '/src/assets/images/product_thanh_long_say_deo_1796193456071.jpg',
    viAlt: 'Kiểm tra chất lượng và màu sắc thành phẩm thanh long sấy dẻo',
    enAlt: 'Inspecting finished soft-dried red dragon fruit quality',
  },
  {
    step: '05',
    viTitle: 'Đóng gói và phân phối',
    enTitle: 'Packaging & Distribution',
    viDescription:
      'Đóng gói hút chân không hoặc túi zip màng ghép chống ẩm cao cấp, dán nhãn truy xuất nguồn gốc rõ ràng và giao hàng nhanh đến đại lý, siêu thị và đối tác xuất khẩu.',
    enDescription:
      'Sealed in moisture-barrier zip pouches or vacuum bulk packs with clear traceability labels, ready for retail chains, distributors, and export.',
    image: '/src/assets/images/pineapple_bowl_clean_1797320779513.jpg',
    viAlt: 'Thành phẩm thơm sấy dẻo ít đường sẵn sàng đóng gói phân phối',
    enAlt: 'Finished soft-dried pineapple less sugar ready for packaging',
  },
];

export function ProcessSection({compact = false}: ProcessSectionProps) {
  const {lang} = useLanguage();

  return (
    <section className="py-16 lg:py-20 bg-[#FAF9F5] border-y border-[#E7EBE0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
            {lang === 'en'
              ? 'Standard Production Process'
              : 'Quy trình sản xuất tiêu chuẩn'}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
            {lang === 'en'
              ? "Five Steps Preserving Vietnam's Finest Tropical Fruit"
              : 'Năm công đoạn giữ trọn tinh hoa trái cây Việt'}
          </h2>
          {!compact && (
            <p className="mt-3 text-base text-[#4B5B4D] leading-relaxed">
              {lang === 'en'
                ? 'Every Le Trung Thien Ltd., Co. product passes through an end-to-end quality control chain from orchard harvest to sealed packaging.'
                : 'Mỗi sản phẩm của Công ty TNHH Lê Trung Thiên đều trải qua chuỗi kiểm soát khép kín từ vườn trồng đến bao bì thành phẩm.'}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {PROCESS_STEPS.map((item) => (
            <article
              key={item.step}
              className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F3F5EE] overflow-hidden">
                <WatermarkedImage
                  src={item.image}
                  alt={lang === 'en' ? item.enAlt : item.viAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="font-mono text-xs font-medium text-[#5D8525] tabular-nums mb-1.5">
                  {lang === 'en' ? `Step ${item.step}` : `Bước ${item.step}`}
                </div>
                <h3 className="text-base font-semibold text-[#1A261B] leading-snug mb-2">
                  {lang === 'en' ? item.enTitle : item.viTitle}
                </h3>
                <p className="text-sm text-[#556357] leading-relaxed">
                  {lang === 'en' ? item.enDescription : item.viDescription}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
