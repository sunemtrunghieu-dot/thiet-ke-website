import {hasVietnameseText, useLanguage} from '../i18n';
import {WatermarkedImage} from './WatermarkedImage';

interface AboutPageProps {
  slogan?: string;
  onExploreProducts: () => void;
  onContact: () => void;
}

const CORE_VALUES = [
  {
    num: '01',
    viTitle: 'Đam mê phục vụ',
    enTitle: 'Passion to Serve',
    viDesc:
      'Chúng tôi là tập thể gắn kết bởi niềm đam mê phục vụ người tiêu dùng, gia đình và xã hội. Hành trình của chúng tôi bắt nguồn từ mong muốn tạo ra tác động tích cực cho người nông dân và sự thịnh vượng của quê hương.',
    enDesc:
      'We are a collective driven by a passion to serve our consumers, our families, and society. Our journey is rooted in generating a positive impact for our farmers and the prosperity of our homeland.',
  },
  {
    num: '02',
    viTitle: 'Tinh thần đổi mới sáng tạo',
    enTitle: 'Spirit of Innovation',
    viDesc:
      'Chúng tôi xây dựng môi trường nơi sự đổi mới không chỉ được khuyến khích mà còn là yếu tố cốt lõi trong mọi hoạt động nghiên cứu và sản xuất.',
    enDesc:
      'We foster an environment where innovation is not only encouraged but essential to every activity we undertake.',
  },
  {
    num: '03',
    viTitle: 'Sự đoàn kết',
    enTitle: 'Unity',
    viDesc:
      'Trong tổ chức, chúng tôi vun đắp văn hóa yêu thương và tôn trọng lẫn nhau, trân trọng và thấu hiểu sự khác biệt riêng của từng thành viên.',
    enDesc:
      'Within our organization, we cultivate a culture of mutual love and respect, valuing and understanding the unique differences of every member.',
  },
];

const PARTNER_SOLUTIONS = [
  {
    num: '01',
    viTitle: 'Gia công OEM nhãn hàng riêng',
    enTitle: 'OEM Production for Private Labels',
    viDesc:
      'Chúng tôi sản xuất OEM cho thương hiệu riêng của đối tác, đảm nhiệm chuỗi cung ứng trọn gói: quý đối tác nhận thành phẩm hoàn chỉnh, lưu kho và phân phối qua hệ thống kênh bán hàng của mình.',
    enDesc:
      "We produce OEM for our partners' private labels and handle end-to-end supply: you receive finished goods, store them, and distribute them through your own distribution channels.",
  },
  {
    num: '02',
    viTitle: 'Cung ứng nguyên liệu dạng lớn (Bulk)',
    enTitle: 'Bulk Supply',
    viDesc:
      'Cung cấp thành phẩm đóng kiện sỉ quy cách lớn. Đối tác có thể phân phối trực tiếp dạng xá, tự đóng gói bao bì bán lẻ tại cơ sở hoặc gia công đóng gói lại tại thị trường sở tại.',
    enDesc:
      'We supply products in bulk formats. Partners may distribute in bulk as-is, package smaller retail units at their own facility, or outsource repackaging locally before distribution.',
  },
  {
    num: '03',
    viTitle: 'Đóng gói bán lẻ thương hiệu LeTrungThien',
    enTitle: 'LeTrungThien Branded Retail Packaging',
    viDesc:
      'Cung cấp các dòng sản phẩm đóng gói bán lẻ hoàn chỉnh dưới thương hiệu LeTrungThien – Lưu Giữ Giá Trị Thiên Nhiên. Đối tác có thể trở thành nhà phân phối độc quyền tại phân khúc và khu vực thế mạnh.',
    enDesc:
      'We offer individually packaged retail products under our brand, LeTrungThien – Preserving the Values of Nature. Partners may become exclusive distributors in the market segments and regions where they have the strongest advantages.',
  },
  {
    num: '04',
    viTitle: 'Hợp tác nghiên cứu & phát triển (R&D)',
    enTitle: 'R&D Collaboration',
    viDesc:
      'Đồng hành cùng đối tác trong nghiên cứu phát triển công thức sản phẩm phù hợp nhất với thị trường mục tiêu. Mọi thông tin công thức và dự án được bảo mật chặt chẽ nhằm bảo vệ quyền lợi đối tác.',
    enDesc:
      "We collaborate with partners on R&D to develop products tailored to their target markets. Development details are kept strictly confidential to protect our partners' interests.",
  },
];

const PRODUCT_PORTFOLIO = [
  {
    viTitle: 'Trái cây sấy dẻo',
    enTitle: 'Dried Fruits',
    viItems:
      'Xoài sấy dẻo, thơm (dứa) sấy dẻo, chanh dây sấy dẻo, đu đủ sấy dẻo, mãng cầu sấy dẻo, ổi sấy dẻo, mít sấy dẻo, thanh long sấy dẻo, dừa sấy giòn, nha đam sấy.',
    enItems:
      'Dried mango, dried pineapple, dried passion fruit, dried papaya, dried soursop, dried guava, dried jackfruit, dried dragon fruit, crispy dried coconut, dried aloe vera.',
  },
  {
    viTitle: 'Trái cây sấy tẩm vị',
    enTitle: 'Dried Fruits with Flavored Coatings',
    viItems:
      'Trái cây sấy kết hợp hương vị đặc trưng hấp dẫn như gừng, nước cốt chanh, chanh dây, hương cam, thảo mộc và gia vị tự nhiên như quế, bạc hà...',
    enItems:
      'Dried fruits enhanced with distinctive natural flavors such as ginger, lime/lemon juice, passion fruit juice, orange aroma, and aromatic herbs/spices like cinnamon and mint.',
  },
  {
    viTitle: 'Thanh trái cây & năng lượng tự nhiên',
    enTitle: 'Dried Fruit Bars',
    viItems:
      'Thanh xoài, thanh chanh dây, thanh đu đủ, thanh mít, thanh thơm, thanh thanh long tiện lợi giàu dinh dưỡng.',
    enItems:
      'Mango bar, passion fruit bar, papaya bar, jackfruit bar, pineapple bar, dragon fruit bar.',
  },
  {
    viTitle: 'Trái cây sấy nhúng sô-cô-la',
    enTitle: 'Chocolate-Dipped Dried Fruits',
    viItems:
      'Xoài sấy nhúng sô-cô-la, thơm sấy nhúng sô-cô-la, cam sấy nhúng sô-cô-la.',
    enItems:
      'Chocolate-dipped dried mango, chocolate-dipped dried pineapple, chocolate-dipped dried orange.',
  },
];

const VISION_PILLARS = [
  {
    num: '01',
    viTitle: 'Nâng tầm giá trị nông sản Việt',
    enTitle: 'Elevating the Value of Vietnamese Produce',
    viDesc:
      'Chúng tôi trân trọng được góp một phần nhỏ bé vào hành trình đưa hương vị quê hương ra thế giới. Từng bước bền bỉ mang nông sản Việt chất lượng cao vươn ra toàn cầu để công sức của người nông dân được ghi nhận xứng đáng ở khắp mọi nơi.',
    enDesc:
      'We are humble to play a part in bringing the flavors of our homeland to the world—moving step by step to bring premium Vietnamese products to the global stage and ensure the hard work of our farmers is recognized everywhere.',
  },
  {
    num: '02',
    viTitle: 'Nền tảng học hỏi và hợp tác chân thành',
    enTitle: 'A Foundation of Learning and Partnership',
    viDesc:
      'Chúng tôi tin rằng sự trưởng thành bền vững đến từ tinh thần cầu thị và sẵn sàng học hỏi. Bằng việc lắng nghe đối tác và cởi mở với ý tưởng mới, mỗi mối quan hệ hợp tác đều là cơ hội cùng cải tiến và phát triển.',
    enDesc:
      'We believe true growth comes from an open heart and a readiness to learn. By listening to our partners and embracing new ideas, we build sincere relationships where every partnership is a chance to grow together.',
  },
  {
    num: '03',
    viTitle: 'Không ngừng tiến bước nhờ đổi mới',
    enTitle: 'Moving Forward Every Day Through Innovation',
    viDesc:
      'Luôn có không gian để làm tốt hơn mỗi ngày. Chúng tôi liên tục lắng nghe, nghiên cứu và ứng dụng công nghệ mới, kết hợp hương vị truyền thống với tri thức hiện đại để nâng cao chất lượng phục vụ sức khỏe và khẩu vị khách hàng.',
    enDesc:
      'There is always room to do better. We move forward every day by listening, researching, and bringing new technology into our work—blending traditional flavors with modern science to serve our customers.',
  },
  {
    num: '04',
    viTitle: 'Kiến tạo tăng trưởng bền vững cho cộng đồng',
    enTitle: 'Building Sustainable Growth for Our Community',
    viDesc:
      'Chúng tôi chọn đi từng bước chậm mà chắc để xây dựng tương lai dài lâu: phát triển doanh nghiệp vững mạnh, đồng hành cùng nông dân địa phương và đóng góp cho sự phát triển bền vững của ngành trái cây – hạt sấy Việt Nam.',
    enDesc:
      "We believe in moving forward steadily to build a lasting future—growing a resilient business that supports local farmers and contributes to the long-term development of Vietnam's dried fruit and nut industry.",
  },
];

const EXECUTIVE_TEAM = [
  {
    viName: 'TS. Lê Trung Thiên',
    enName: 'Dr. Thien Trung Le',
    viRole: 'Nhà sáng lập & Chủ tịch (Founder & President)',
    enRole: 'Founder & President',
    viBackground: 'Tiến sĩ Khoa học Thực phẩm (PhD in Food Science).',
    enBackground: 'PhD in Food Science.',
    viDetail:
      'Trưởng bộ môn và Giảng viên cao cấp ngành Khoa học & Công nghệ Thực phẩm tại Trường Đại học Nông Lâm TP.HCM.',
    enDetail:
      'Department Head and Senior Lecturer in Food Science and Technology at Nong Lam University – Ho Chi Minh City.',
  },
  {
    viName: 'ThS. Trương Thị Huỳnh',
    enName: 'Ms. Truong Thi Huynh',
    viRole: 'Đồng sáng lập & Giám đốc Sản xuất (Co-founder & Production Director)',
    enRole: 'Co-founder & Production Director',
    viBackground: 'Thạc sĩ Công nghệ Thực phẩm (MSc in Food Technology).',
    enBackground: 'Master of Science (MSc) in Food Technology.',
    viDetail:
      'Điều hành toàn bộ quy trình sản xuất và hệ thống kiểm soát đảm bảo chất lượng nhà máy.',
    enDetail:
      'Oversees all manufacturing processes and quality assurance protocols.',
  },
];

export function AboutPage({
  slogan = 'Lưu Giữ Giá Trị Thiên Nhiên',
  onExploreProducts,
  onContact,
}: AboutPageProps) {
  const {lang} = useLanguage();
  const displaySlogan =
    lang === 'en' && hasVietnameseText(slogan)
      ? "Preserving Nature's Value"
      : slogan;

  return (
    <div className="bg-white">
      {/* 1. About Us Hero */}
      <section className="py-14 lg:py-20 bg-[#FAF9F5] border-b border-[#E7EBE0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold tracking-wider text-[#315C32]">
              {lang === 'en' ? 'About Us' : 'Giới thiệu doanh nghiệp'}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1A261B] leading-tight">
              {lang === 'en'
                ? 'Le Trung Thien Co., Ltd'
                : 'Công ty TNHH Lê Trung Thiên'}
            </h1>
            <p className="text-base text-[#465548] leading-relaxed">
              {lang === 'en'
                ? 'Our team was founded by Assoc. Prof. Dr. Lê Trung Thiên, a lecturer in the Faculty of Food Technology at Nong Lam University – Ho Chi Minh City. Our journey began with a collaborative research project with Prof. Dr. ir. Katleen Raes and other Food Technology professors at Ghent University, Belgium, sponsored by VLIR-UOS. The project focused on increasing the value of fruit and supporting a more sustainable fruit industry through the use of fruit by-products. From this effort, our first two products were dried pomelo peel and dried passion fruit.'
                : 'Đội ngũ của chúng tôi được sáng lập bởi PGS.TS. Lê Trung Thiên, giảng viên Khoa Công nghệ Thực phẩm tại Trường Đại học Nông Lâm TP.HCM. Hành trình khởi nguồn từ dự án hợp tác nghiên cứu cùng GS.TS. Katleen Raes và các giáo sư ngành Công nghệ Thực phẩm tại Đại học Ghent (Bỉ), dưới sự tài trợ của chương trình VLIR-UOS. Dự án tập trung gia tăng giá trị cho trái cây và thúc đẩy ngành nông sản phát triển bền vững thông qua việc tận dụng phụ phẩm từ quả, tạo nên hai sản phẩm đầu tiên là vỏ bưởi sấy và chanh dây sấy.'}
            </p>
            <p className="text-base text-[#465548] leading-relaxed">
              {lang === 'en'
                ? 'Guided by our mission to research and develop healthier products while offering greater convenience for modern lifestyles, we continue to expand our production capacity and broaden our product range to cover almost all dried fruits grown in Vietnam—serving both domestic and international markets with natural, distinctive, and more nutritious products. With our core value of passion to serve, we are always open to collaboration to craft the most suitable solutions and bring our products closer to consumers.'
                : 'Với sứ mệnh nghiên cứu và phát triển các sản phẩm lành mạnh, tiện lợi hơn cho lối sống hiện đại, chúng tôi không ngừng mở rộng năng lực sản xuất và đa dạng hóa danh mục bao phủ hầu hết các loại trái cây sấy tại Việt Nam, phục vụ khách hàng trong nước và quốc tế bằng những sản phẩm tự nhiên, đặc sắc và giàu dinh dưỡng. Với giá trị cốt lõi là đam mê phục vụ, chúng tôi luôn sẵn sàng hợp tác cùng đối tác để tạo ra giải pháp phù hợp nhất, đưa sản phẩm đến gần hơn với người tiêu dùng.'}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onExploreProducts}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg transition-colors cursor-pointer"
              >
                {lang === 'en'
                  ? 'View Product Catalog'
                  : 'Xem danh mục sản phẩm'}
              </button>
              <button
                type="button"
                onClick={onContact}
                className="px-5 py-2.5 text-sm font-semibold text-[#315C32] bg-white border border-[#D4DEC6] hover:bg-[#F3F7EC] rounded-lg transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Partner With Us' : 'Liên hệ hợp tác'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-[#E5E8E0]">
              <WatermarkedImage
                src="/assets/aistudio/image_3123b564.png"
                alt={
                  lang === 'en'
                    ? 'Le Trung Thien Co., Ltd clean packaging and quality inspection floor'
                    : 'Khu vực đóng gói và kiểm soát chất lượng Công ty TNHH Lê Trung Thiên'
                }
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Mission & Core Values */}
      <section className="py-16 bg-white border-b border-[#EAEDE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold tracking-wider text-[#315C32]">
                {lang === 'en' ? 'Our Mission' : 'Sứ mệnh của chúng tôi'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A261B] leading-snug">
                {lang === 'en'
                  ? 'Science-driven nutrition for modern lifestyles'
                  : 'Ứng dụng khoa học công nghệ vì thực phẩm lành mạnh & tiện lợi'}
              </h2>
            </div>
            <div className="lg:col-span-7 bg-[#FAFBF7] border border-[#E5E8E0] rounded-2xl p-7 space-y-3">
              <p className="text-base text-[#334134] leading-relaxed font-medium">
                {lang === 'en'
                  ? 'Our mission is to research and apply advanced science and technology to develop and produce healthier, more convenient products—matching the modern lifestyle needs of consumers.'
                  : 'Sứ mệnh của chúng tôi là nghiên cứu và ứng dụng khoa học công nghệ tiên tiến để phát triển và sản xuất ra các dòng sản phẩm lành mạnh hơn, tiện lợi hơn, đáp ứng nhu cầu lối sống hiện đại của người tiêu dùng.'}
              </p>
              <p className="text-sm text-[#556457] leading-relaxed">
                {lang === 'en'
                  ? 'Operated by Le Trung Thien Co., Ltd. (LeTrungThien), we are a community of individuals united by a shared mindset and collective action.'
                  : 'Được vận hành bởi Công ty TNHH Lê Trung Thiên (LeTrungThien), chúng tôi là cộng đồng của những con người đồng lòng về tư duy và hành động.'}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-6">
              <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-1">
                {lang === 'en' ? 'Our Core Values' : 'Giá trị cốt lõi'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A261B]">
                {lang === 'en'
                  ? 'The principles uniting our team'
                  : 'Ba giá trị dẫn dắt tập thể Lê Trung Thiên'}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {CORE_VALUES.map((val) => (
                <div
                  key={val.num}
                  className="p-7 rounded-2xl border border-[#E5E8E0] bg-white space-y-3"
                >
                  <div className="text-xs font-mono font-medium text-[#5D8525] tabular-nums">
                    {val.num}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#1A261B]">
                    {lang === 'en' ? val.enTitle : val.viTitle}
                  </h3>
                  <p className="text-sm text-[#4B5B4D] leading-relaxed">
                    {lang === 'en' ? val.enDesc : val.viDesc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Partner With Us */}
      <section className="py-16 bg-[#FAF9F5] border-b border-[#E7EBE0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
              {lang === 'en' ? 'Partner With Us' : 'Hợp tác cùng chúng tôi'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
              {lang === 'en'
                ? 'Flexible manufacturing & supply solutions'
                : 'Giải pháp sản xuất & cung ứng linh hoạt cho đối tác'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {PARTNER_SOLUTIONS.map((item) => (
              <div
                key={item.num}
                className="p-7 rounded-2xl border border-[#E5E8E0] bg-white space-y-3"
              >
                <div className="text-xs font-mono font-medium text-[#5D8525] tabular-nums">
                  {item.num}
                </div>
                <h3 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? item.enTitle : item.viTitle}
                </h3>
                <p className="text-sm text-[#4B5B4D] leading-relaxed">
                  {lang === 'en' ? item.enDesc : item.viDesc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Our Products & Market Presence */}
      <section className="py-16 bg-white border-b border-[#EAEDE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
                {lang === 'en' ? 'Our Products' : 'Danh mục sản phẩm chủ lực'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
                {lang === 'en'
                  ? 'Diverse tropical dried fruit & nut lines'
                  : 'Hệ sinh thái sản phẩm trái cây và nông sản chế biến'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PRODUCT_PORTFOLIO.map((cat) => (
                <div
                  key={cat.enTitle}
                  className="p-6 rounded-xl border border-[#E5E8E0] bg-[#FAFBF7] space-y-2"
                >
                  <h3 className="text-base font-bold text-[#1A261B]">
                    {lang === 'en' ? cat.enTitle : cat.viTitle}
                  </h3>
                  <p className="text-sm text-[#4B5B4D] leading-relaxed">
                    {lang === 'en' ? cat.enItems : cat.viItems}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#315C32] text-white p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[#C7E09E]">
                {lang === 'en' ? 'Market Presence' : 'Hiện diện thị trường'}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {lang === 'en'
                  ? 'From Vietnam to global retail shelves'
                  : 'Từ Việt Nam vươn ra thị trường quốc tế'}
              </h3>
            </div>
            <div className="lg:col-span-8 space-y-3 text-sm sm:text-base text-[#E2EDE2] leading-relaxed">
              <p>
                {lang === 'en'
                  ? "Driven by a passion to serve and a commitment to R&D, our offerings—under the LeTrungThien brand or our partners' private labels—are currently available in Europe, the USA, Korea, Australia, Malaysia, and the Philippines."
                  : 'Được dẫn dắt bởi đam mê phục vụ và cam kết nghiên cứu phát triển, các dòng sản phẩm dưới thương hiệu LeTrungThien hoặc nhãn riêng của đối tác hiện đã có mặt tại Châu Âu, Hoa Kỳ, Hàn Quốc, Úc, Malaysia và Philippines.'}
              </p>
              <p>
                {lang === 'en'
                  ? 'In Vietnam, our products are distributed across major supermarket chains, tourism-focused retail outlets, seasonal gift channels (Lunar New Year), and leading e-commerce platforms.'
                  : 'Tại thị trường Việt Nam, sản phẩm hiện diện tại các hệ thống siêu thị lớn, cửa hàng đặc sản – du lịch, kênh quà biếu lễ Tết và các sàn thương mại điện tử uy tín.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Production Process Differences (Two-Stage Drying Technology) */}
      <section className="py-16 bg-[#FAF9F5] border-b border-[#E7EBE0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[#315C32]">
              {lang === 'en'
                ? 'Production Process Differences'
                : 'Điểm khác biệt trong quy trình sản xuất'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
              {lang === 'en' ? (
                <>
                  Guiding Principle: &ldquo;{displaySlogan}&rdquo;
                </>
              ) : (
                <>
                  Phương châm chế biến: &ldquo;{displaySlogan}&rdquo;
                </>
              )}
            </h2>
            <p className="text-base text-[#465548] leading-relaxed">
              {lang === 'en'
                ? "Based on scientific research and careful technology selection, we apply processing steps that are just enough to retain the fruit's natural characteristics and preserve sensitive bioactive components."
                : 'Dựa trên nền tảng nghiên cứu khoa học và lựa chọn công nghệ kỹ lưỡng, chúng tôi áp dụng các bước chế biến vừa đủ để giữ trọn đặc tính tự nhiên của trái cây và bảo toàn các hoạt chất sinh học nhạy cảm.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            <div className="p-7 rounded-2xl border border-[#E5E8E0] bg-white space-y-3">
              <div className="text-xs font-mono font-medium text-[#5D8525] tabular-nums">
                {lang === 'en'
                  ? 'STAGE 01 · 60–65°C'
                  : 'GIAI ĐOẠN 01 · 60–65°C'}
              </div>
              <h3 className="font-display text-xl font-bold text-[#1A261B]">
                {lang === 'en'
                  ? 'High-Temperature Drying (Free Water Removal)'
                  : 'Sấy nhiệt độ cao (Tách nước tự do)'}
              </h3>
              <p className="text-sm text-[#4B5B4D] leading-relaxed">
                {lang === 'en'
                  ? 'In Stage 1, hot air at 60–65°C rapidly evaporates abundant free moisture on the fruit surface. Because evaporation is endothermic (absorbing heat), the internal fruit temperature does not climb excessively.'
                  : 'Ở giai đoạn đầu, không khí sấy ở mức 60–65°C giúp làm bay hơi nhanh lượng nước tự do dồi dào trong trái cây. Nhờ quá trình bay hơi thu nhiệt, nhiệt độ thực tế bên trong lát quả không bị tăng cao quá mức.'}
              </p>
            </div>

            <div className="p-7 rounded-2xl border border-[#E5E8E0] bg-white space-y-3">
              <div className="text-xs font-mono font-medium text-[#5D8525] tabular-nums">
                {lang === 'en'
                  ? 'STAGE 02 · 25–30°C'
                  : 'GIAI ĐOẠN 02 · 25–30°C'}
              </div>
              <h3 className="font-display text-xl font-bold text-[#1A261B]">
                {lang === 'en'
                  ? 'Heat Pump Low-Temperature Drying (Bound Water Removal)'
                  : 'Sấy lạnh bơm nhiệt (Tách nước liên kết)'}
              </h3>
              <p className="text-sm text-[#4B5B4D] leading-relaxed">
                {lang === 'en'
                  ? 'Once free water is removed, the remaining moisture is tightly bound within plant tissue and evaporates slowly. Switching to a 25–30°C heat-pump dehumidified airflow prevents heat damage while drying smoothly.'
                  : 'Khi nước tự do đã thoát ra, phần ẩm còn lại liên kết chặt trong mô thực vật và bay hơi chậm hơn. Chuyển sang sấy bơm nhiệt ở mức 25–30°C với dàn lạnh ngưng tụ tách ẩm giúp làm khô nhẹ nhàng mà không làm biến tính sản phẩm.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            <div className="p-6 rounded-xl border border-[#E5E8E0] bg-white space-y-2">
              <h3 className="text-base font-bold text-[#1A261B]">
                {lang === 'en'
                  ? 'Benefits of Heat Pump Low-Temperature Drying'
                  : 'Lợi ích của công nghệ sấy bơm nhiệt nhiệt độ thấp'}
              </h3>
              <p className="text-sm text-[#4B5B4D] leading-relaxed">
                {lang === 'en'
                  ? 'Helps retain vibrant natural color and authentic fruit aroma while preserving heat-sensitive nutrients such as vitamin C and natural polyphenols.'
                  : 'Giúp sản phẩm giữ được màu sắc tự nhiên tươi sáng, hương vị đặc trưng và bảo toàn hiệu quả các dưỡng chất nhạy cảm với nhiệt như vitamin C và polyphenol.'}
              </p>
            </div>

            <div className="p-6 rounded-xl border border-[#E5E8E0] bg-white space-y-2">
              <h3 className="text-base font-bold text-[#1A261B]">
                {lang === 'en'
                  ? 'Limited Sugar Addition for Texture & Taste'
                  : 'Hạn chế đường bổ sung để giữ trọn vị tự nhiên'}
              </h3>
              <p className="text-sm text-[#4B5B4D] leading-relaxed">
                {lang === 'en'
                  ? 'Controlled minimal sugar is used solely to ensure a soft, pleasant mouthfeel while keeping the authentic taste profile of the fruit front and center.'
                  : 'Sử dụng lượng đường kiểm soát ở mức tối thiểu chỉ vừa đủ tạo độ mềm dẻo hài hòa, giữ nguyên bản sắc tự nhiên của từng loại trái cây Việt Nam.'}
              </p>
            </div>
          </div>

          <div className="pt-4">
            <div className="mb-5">
              <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-1">
                {lang === 'en'
                  ? 'Inside Our Manufacturing Facility'
                  : 'Hình ảnh thực tế tại nhà máy'}
              </p>
              <h3 className="font-display text-2xl font-bold text-[#1A261B]">
                {lang === 'en'
                  ? 'From Fresh Orchard Intake to Hygienic Drying & Packaging'
                  : 'Từ khâu tiếp nhận trái cây tươi đến sấy dẻo & đóng gói sạch'}
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  src: '/assets/aistudio/image_b9306f1c.png',
                  viCaption: 'Tiếp nhận & tuyển chọn xoài tươi tại xưởng',
                  enCaption: 'Fresh Mango Sorting & Intake',
                },
                {
                  src: '/assets/aistudio/image_820519a1.png',
                  viCaption: 'Kho tập kết nguồn nguyên liệu thơm (dứa) tươi',
                  enCaption: 'Fresh Pineapple Raw Material Hall',
                },
                {
                  src: '/assets/aistudio/image_f963ae3f.png',
                  viCaption: 'Hệ thống khay sấy inox kiểm soát nhiệt độ',
                  enCaption: 'Stainless-Steel Drying Racks',
                },
                {
                  src: '/assets/aistudio/image_3123b564.png',
                  viCaption: 'Khu vực đóng gói khép kín đạt chuẩn vệ sinh',
                  enCaption: 'Clean Hygienic Packaging Line',
                },
              ].map((photo) => (
                <figure
                  key={photo.src}
                  className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#F3F5EE] overflow-hidden">
                    <WatermarkedImage
                      src={photo.src}
                      alt={lang === 'en' ? photo.enCaption : photo.viCaption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="px-4 py-3 text-xs font-medium text-[#334134]">
                    {lang === 'en' ? photo.enCaption : photo.viCaption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Our Vision */}
      <section className="py-16 bg-white border-b border-[#EAEDE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
              {lang === 'en' ? 'Our Vision' : 'Tầm nhìn phát triển'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
              {lang === 'en'
                ? 'Four pillars guiding our long-term journey'
                : 'Bốn định hướng cho hành trình phát triển dài lâu'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {VISION_PILLARS.map((item) => (
              <div
                key={item.num}
                className="p-7 rounded-2xl border border-[#E5E8E0] bg-[#FAFBF7] space-y-2.5"
              >
                <div className="text-xs font-mono font-medium text-[#5D8525] tabular-nums">
                  {item.num}
                </div>
                <h3 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? item.enTitle : item.viTitle}
                </h3>
                <p className="text-sm text-[#4B5B4D] leading-relaxed">
                  {lang === 'en' ? item.enDesc : item.viDesc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Our Executive Team */}
      <section className="py-16 bg-[#FAF9F5] border-b border-[#E7EBE0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#315C32] mb-2">
              {lang === 'en' ? 'Our Executive Team' : 'Ban điều hành & Chuyên gia'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
              {lang === 'en'
                ? 'Led by Food Science researchers & industry operators'
                : 'Đội ngũ sáng lập từ nền tảng Khoa học Công nghệ Thực phẩm'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {EXECUTIVE_TEAM.map((member) => (
              <div
                key={member.enName}
                className="p-7 rounded-2xl border border-[#E5E8E0] bg-white space-y-2.5"
              >
                <h3 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? member.enName : member.viName}
                </h3>
                <div className="text-xs font-semibold text-[#315C32]">
                  {lang === 'en' ? member.enRole : member.viRole}
                </div>
                <p className="text-xs text-[#5E6E60]">
                  <strong className="text-[#334134]">
                    {lang === 'en' ? 'Academic Background: ' : 'Học vấn: '}
                  </strong>
                  {lang === 'en' ? member.enBackground : member.viBackground}
                </p>
                <p className="text-sm text-[#4B5B4D] leading-relaxed">
                  {lang === 'en' ? member.enDetail : member.viDetail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Partnership Commitment Callout */}
      <section className="py-14 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-10 rounded-2xl bg-[#315C32] text-white text-center space-y-5">
            <blockquote className="font-display text-lg sm:text-2xl font-semibold leading-relaxed text-[#F3F8EB]">
              &ldquo;
              {lang === 'en'
                ? 'Partner with us to provide and elevate healthier food options while supporting sustainable agriculture with a passion to serve and a commitment to innovation. Together, we can improve the lives of disadvantaged farmers and generate a positive impact!'
                : 'Hãy đồng hành cùng chúng tôi mang đến và nâng tầm những lựa chọn thực phẩm lành mạnh hơn, đồng thời hỗ trợ nền nông nghiệp bền vững với đam mê phục vụ và cam kết đổi mới. Cùng nhau, chúng ta có thể cải thiện đời sống của bà con nông dân và tạo ra những giá trị tích cực cho cộng đồng!'}
              &rdquo;
            </blockquote>
            <div>
              <button
                type="button"
                onClick={onContact}
                className="px-6 py-3 text-sm font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-xl transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Connect With Our Team' : 'Kết nối hợp tác ngay'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
