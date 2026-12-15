import {drawCompanyWatermarkOnCanvas} from '../utils/watermark';
import type {
  CompanyInfo,
  ProcurementFruit,
  Product,
  ProductCostSheet,
  SiteContent,
  Supplier,
} from '../types';

export const DEFAULT_COMPANY: CompanyInfo = {
  companyName: 'CÔNG TY TNHH LÊ TRUNG THIÊN',
  slogan: 'Lưu Giữ Giá Trị Thiên Nhiên',
  address: '450 Nguyễn Xiển, Phường Long Bình, TPHCM',
  phone: '0878.074.717 (Trung Hiếu)',
  email: 'sunemtrunghieu@gmail.com',
  zalo: '0878.074.717',
  facebook: 'Đang cập nhật',
  businessHours: 'Thứ 2 – Thứ 7: 08:00 – 17:30',
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroImageUrl: '/src/assets/images/hero_le_trung_thien_1796193456495.jpg',
  heroTitleVi: 'Lưu Giữ Giá Trị Thiên Nhiên',
  heroTitleEn: "Preserving Nature's Value",
  heroSubtitleVi:
    'Lê Trung Thiên — letrungthien.com là trang web chính thức của nhà sản xuất Công ty TNHH Lê Trung Thiên.',
  heroSubtitleEn:
    'Le Trung Thien — letrungthien.com is the official website of the manufacturer Le Trung Thien Ltd., Co.',
  storyTitleVi:
    'Lê Trung Thiên — letrungthien.com là trang web chính thức của nhà sản xuất Công ty TNHH Lê Trung Thiên.',
  storyTitleEn:
    'Le Trung Thien — letrungthien.com is the official website of the manufacturer Le Trung Thien Co., Ltd.',
  storyBodyVi: [
    'Đội ngũ của chúng tôi được sáng lập bởi PGS.TS. Lê Trung Thiên, giảng viên Khoa Công nghệ Thực phẩm tại Trường Đại học Nông Lâm TP. Hồ Chí Minh. Hành trình bắt đầu từ dự án nghiên cứu hợp tác với GS.TS. Katleen Raes và các giáo sư Công nghệ Thực phẩm tại Đại học Ghent (Bỉ), do VLIR-UOS tài trợ, tập trung gia tăng giá trị và phát triển bền vững ngành trái cây thông qua tận dụng phụ phẩm từ quả. Hai sản phẩm đầu tiên từ nỗ lực này là vỏ bưởi sấy và chanh dây sấy.',
    'Với sứ mệnh nghiên cứu phát triển các sản phẩm lành mạnh và tiện lợi hơn cho lối sống hiện đại, chúng tôi tiếp tục mở rộng năng lực sản xuất và đa dạng hóa danh mục bao phủ hầu hết các loại trái cây sấy tại Việt Nam, phục vụ cả thị trường trong nước và quốc tế bằng những sản phẩm tự nhiên, đặc trưng và giàu dinh dưỡng hơn.',
    'Với giá trị cốt lõi là đam mê phục vụ, chúng tôi luôn cởi mở hợp tác cùng các đối tác để tạo ra những giải pháp phù hợp nhất, đưa sản phẩm đến gần hơn với người tiêu dùng.',
  ].join('\n\n'),
  storyBodyEn: [
    'Our team was founded by Assoc. Prof. Dr. Lê Trung Thiên, a lecturer in the Faculty of Food Technology at Nong Lam University – Ho Chi Minh City. Our journey began with a collaborative research project with Prof. Dr. ir. Katleen Raes and other Food Technology professors at Ghent University, Belgium, sponsored by VLIR-UOS. The project focused on increasing the value of fruit and supporting a more sustainable fruit industry through the use of fruit by-products. From this effort, our first two products were dried pomelo peel and dried passion fruit.',
    'Guided by our mission to research and develop healthier products while offering greater convenience for modern lifestyles, we continue to expand our production capacity and broaden our product range to cover almost all dried fruits grown in Vietnam. We serve both customers in Vietnam and international markets with products that are natural, distinctive, and more nutritious.',
    'With our core value of passion to serve, we are always open to collaboration. Together, we work with our partners to generate the most suitable solutions—helping bring our products closer to consumers.',
  ].join('\n\n'),
  factoryPhotos: [
    {
      imageUrl: '/assets/aistudio/image_b9306f1c.png',
      captionVi:
        'Nguyên liệu xoài tươi tuyển chọn tại khu tiếp nhận nhà máy Lê Trung Thiên',
      captionEn:
        'Fresh harvested mangoes arriving at Le Trung Thien receiving area',
    },
    {
      imageUrl: '/assets/aistudio/image_820519a1.png',
      captionVi:
        'Kho tập kết thơm (dứa) tươi phục vụ chế biến trái cây sấy dẻo',
      captionEn:
        'Fresh pineapple crates at Le Trung Thien raw material warehouse',
    },
    {
      imageUrl: '/assets/aistudio/image_f963ae3f.png',
      captionVi:
        'Hệ thống khay sấy inox chứa lát xoài vàng trong phòng sấy nhà máy',
      captionEn:
        'Stainless-steel drying racks loaded with golden mango slices',
    },
    {
      imageUrl: '/assets/aistudio/image_3123b564.png',
      captionVi:
        'Phòng đóng gói sạch và kiểm tra thành phẩm đạt chuẩn an toàn thực phẩm',
      captionEn:
        'Clean hygienic packaging and quality inspection line at Le Trung Thien Co., Ltd',
    },
  ],
};

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-xoai-nguyen-ban',
    slug: 'xoai-say-deo-nguyen-ban',
    name: 'Xoài sấy dẻo',
    fruitCategory: 'Xoài',
    flavor: 'Ít đường',
    shortDescription:
      'Bồi đắp bởi phù sa trù phú Đồng bằng Sông Cửu Long — ít đường, hương thơm nhiệt đới đậm đà và độ dẻo mềm tự nhiên.',
    fullDescription:
      'BỒI ĐẮP BỞI PHÙ SA TRÙ PHÚ ĐỒNG BẰNG SÔNG CỬU LONG. Sản phẩm bán chạy nhất mọi thời đại được yêu thích trên toàn cầu, ít đường bổ sung, giữ trọn hương thơm nhiệt đới và độ dẻo mềm tự nhiên.',
    ingredients: '',
    highlights: [
      'Sản phẩm nằm trong top 3 bán chạy toàn cầu và dẫn đầu sản lượng xuất khẩu',
      'Công thức ít đường được kiểm soát chặt chẽ giúp giữ độ dẻo mềm và thời gian bảo quản tối ưu',
      'Đạt chuẩn xuất khẩu tại EU, Mỹ, Israel, Hàn Quốc, Thái Lan và Philippines',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM hoặc thùng sỉ 20 kg xuất khẩu',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 135000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
    galleryImages: [
      '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
      '/src/assets/images/mango_slices_clean_1797300633774.jpg',
      '/src/assets/images/mango_factory_clean_1797300634399.jpg',
      '/src/assets/images/mango_orchard_clean_1797300633638.jpg',
      '/assets/aistudio/image_75c772dd.png',
      '/src/assets/images/mango_bulk_pack_clean_1797300636887.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-15T08:45:00.000Z',
  },
  {
    id: 'prod-xoai-muoi-ot',
    slug: 'xoai-say-deo-muoi-ot',
    name: 'Xoài sấy dẻo muối ớt Tây Ninh',
    fruitCategory: 'Xoài',
    flavor: 'Muối ớt',
    shortDescription:
      'Vị ngọt thanh của xoài chín hòa quyện cùng lớp muối ớt cay nhẹ kích thích vị giác, lát xoài dẻo mềm đậm đà.',
    fullDescription:
      'Kết hợp từ nguồn xoài tươi cắt lát dày và muối ớt rang thơm nồng, Xoài sấy dẻo muối ớt Lê Trung Thiên mang đến trải nghiệm ẩm thực nhiệt đới bùng nổ: vị ngọt hậu của xoài chín cân bằng tinh tế với độ mặn cay vừa phải.',
    ingredients: '',
    highlights: [
      'Gia vị phủ đều từng lát xoài, không quá gắt hay quá mặn',
      'Lát xoài cắt đều, giữ độ ẩm dẻo tiêu chuẩn 14–16%',
      'Sản phẩm bán chạy cho kênh bán lẻ hiện đại và cửa hàng tiện lợi',
    ],
    packagingSpecs:
      'Túi zip 100g, 250g, 500g · Đóng thùng 20 túi hoặc xá 5kg',
    storageInfo:
      'Đậy kín miệng túi zip sau khi dùng, để nơi khô mát dưới 25°C. Hạn sử dụng 09 tháng.',
    origin: '',
    priceVnd: 140000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
    isFeatured: false,
    updatedAt: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'prod-thanh-long',
    slug: 'thanh-long-ruot-do-say-deo',
    name: 'Thanh long ruột đỏ sấy dẻo',
    fruitCategory: 'Thanh long',
    flavor: 'Ít đường',
    shortDescription:
      'Sắc hồng ruby tự nhiên bắt mắt, giàu chất xơ và chất chống oxy hóa, độ dẻo thanh mát ít ngọt.',
    fullDescription:
      'Được chế biến từ thanh long ruột đỏ Bình Thuận và Long An thu hoạch đúng độ chín, Thanh long sấy dẻo Lê Trung Thiên giữ lại sắc đỏ tím tự nhiên rực rỡ cùng hạt đen giòn nhẹ đặc trưng. Quy trình sấy dẻo ít đường giúp giữ vị thanh khiết cho người ưa lối sống lành mạnh.',
    ingredients: '',
    highlights: [
      '100% màu sắc tự nhiên từ sắc tố betacyanin của thanh long ruột đỏ',
      'Ít đường, vị ngọt thanh tự nhiên, không gắt cổ',
      'Hạt thanh long giòn nhẹ tạo kết cấu thú vị khi thưởng thức',
    ],
    packagingSpecs: 'Túi zip 150g, 250g, 500g · Đóng kiện sỉ B2B 5kg',
    storageInfo:
      'Tránh nơi ẩm ướt và ánh nắng chiếu trực tiếp. Hạn sử dụng 08 tháng.',
    origin: '',
    priceVnd: 125000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/product_thanh_long_say_deo_1796193456071.jpg',
    isFeatured: true,
    updatedAt: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'prod-mit-say-deo',
    slug: 'mit-say-deo',
    name: 'Mít sấy dẻo',
    fruitCategory: 'Mít',
    flavor: 'Ít đường',
    shortDescription:
      'Món quà thơm lừng từ những khu vườn di sản — hương thơm đặc trưng quyến rũ, độ dẻo mềm vàng ươm cùng nguồn chất xơ thực vật tự nhiên.',
    fullDescription:
      'Món quà thơm lừng từ những khu vườn di sản. Mít sấy dẻo sở hữu hương thơm đặc trưng khó quên và vị ngọt dẻo vàng óng tự nhiên, vừa là món ăn vặt nhiệt đới cao cấp vừa là lựa chọn thay thế thịt thực vật được thị trường phương Tây ưa chuộng.',
    ingredients:
      'Mít (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Hương thơm độc đáo đặc trưng và sức hút cao tại nhiều thị trường quốc tế',
      'Xu hướng nguyên liệu thực vật thay thế thịt được tìm kiếm mạnh tại thị trường phương Tây',
      'Từng lát mít vàng ươm dẻo mềm giữ trọn vị ngọt nhiệt đới tự nhiên',
      'Chứng nhận quốc tế BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 145000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/jackfruit_bowl_clean_1797312731063.jpg',
    galleryImages: [
      '/src/assets/images/jackfruit_bowl_clean_1797312731063.jpg',
      '/src/assets/images/jackfruit_racks_yellow_clean_1797312729152.jpg',
      '/src/assets/images/jackfruit_racks_amber_clean_1797312729467.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-15T08:58:00.000Z',
  },
  {
    id: 'prod-thom-say-deo',
    slug: 'thom-say-deo-it-duong',
    name: 'Thơm sấy dẻo ít đường',
    fruitCategory: 'Thơm (Dứa)',
    flavor: 'Ít đường',
    shortDescription:
      'Linh hồn đậm đà của trái thơm — vị ngọt thanh nhẹ tinh tế lưu giữ hương thơm nồng nàn, sắc vàng rực rỡ và độ dẻo mềm tự nhiên.',
    fullDescription:
      'Linh hồn đậm đà của trái thơm. Dòng trái cây sấy nhiệt đới đang vươn lên thành sản phẩm bán chạy hàng đầu trên thị trường quốc tế. Được chế biến bằng công nghệ sấy bơm nhiệt nhiệt độ thấp tiên tiến, từng lát thơm giữ trọn đặc tính tự nhiên, hương thơm nồng nàn và vị ngon tươi mới. Thơm sấy dẻo ít đường mang lại vị ngọt thanh nhẹ tinh tế giúp bảo toàn hương vị tự nhiên của trái thơm mật cao cấp.',
    ingredients:
      'Thơm (97%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Ít đường tinh tế giúp lưu giữ hương vị tự nhiên của trái thơm mật',
      'Công nghệ sấy bơm nhiệt nhiệt độ thấp giữ nguyên sắc vàng và độ dẻo mềm',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM hoặc thùng sỉ 20 kg xuất khẩu',
      'Đạt tiêu chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 118000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/pineapple_bowl_clean_1797320779513.jpg',
    galleryImages: [
      '/src/assets/images/pineapple_bowl_clean_1797320779513.jpg',
      '/src/assets/images/pineapple_rings_clean_1797320779028.jpg',
      '/src/assets/images/pineapple_bulk_clean_1797320779565.jpg',
      '/src/assets/images/pineapple_carton_clean_1797320783306.jpg',
      '/src/assets/images/pineapple_racks_clean_1797320781759.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-15T08:45:00.000Z',
  },
  {
    id: 'prod-chanh-day',
    slug: 'chanh-day-say-deo-huong-thao',
    name: 'Chanh dây sấy dẻo (dạng lát)',
    fruitCategory: 'Chanh dây',
    flavor: 'Ít đường',
    shortDescription:
      'Dấu ấn vượt thời gian khởi đầu hành trình trái cây nhiệt đới — chanh dây Tây Nguyên sấy nhiệt độ thấp giữ trọn vị tự nhiên và độ dẻo mềm.',
    fullDescription:
      'Chanh dây sấy dẻo là một trong những sản phẩm đầu tiên và là sản phẩm biểu tượng đặc trưng của chúng tôi, được ưa chuộng tại cả thị trường trong nước và quốc tế với kết cấu dẻo mềm tối ưu và hương vị tự nhiên hài hòa.',
    ingredients:
      'Chanh dây (93,3%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid - INS 330), chất chống oxy hóa (sodium metabisulfite - INS 223).',
    highlights: [
      'Nguồn chanh dây tuyển chọn trực tiếp từ vùng cao nguyên Tây Nguyên',
      'Công nghệ sấy nhiệt độ thấp giữ độ dẻo mềm và đặc tính tự nhiên',
      'Đóng gói bán lẻ OEM/ODM hoặc thùng sỉ 20 kg xuất khẩu',
      'Đạt tiêu chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA 4 pillars',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 132000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/passion_fruit_bowl_clean_1797301847274.jpg',
    galleryImages: [
      '/src/assets/images/passion_fruit_bowl_clean_1797301847274.jpg',
      '/src/assets/images/passion_fruit_red_clean_1797301848368.jpg',
      '/src/assets/images/passion_fruit_yellow_clean_1797301854620.jpg',
    ],
    isFeatured: false,
    updatedAt: '2026-12-14T18:30:00.000Z',
  },
  {
    id: 'prod-vo-buoi',
    slug: 'vo-buoi-say-deo-giam-the',
    name: 'Vỏ bưởi sấy dẻo hương tinh dầu',
    fruitCategory: 'Vỏ bưởi',
    flavor: 'Ít đường',
    shortDescription:
      'Vỏ bưởi da xanh xử lý kỹ thuật giảm đắng, giữ nguyên tinh dầu tự nhiên thơm dịu và độ dẻo thanh mát.',
    fullDescription:
      'Tận dụng lớp vỏ xanh thơm tinh dầu từ bưởi da xanh Bến Tre, qua công đoạn sơ chế trích ly vị đắng nhẹ và sên sấy nhiệt thấp, Vỏ bưởi sấy dẻo Lê Trung Thiên có vị ngọt dịu, the mát nhẹ nơi đầu lưỡi và rất giàu chất xơ.',
    ingredients: '',
    highlights: [
      'Giữ hương tinh dầu bưởi tự nhiên dễ chịu, giúp ấm cổ họng',
      'Không bị đắng gắt, sợi vỏ dẻo dai vừa miệng',
      'Ít calo, phù hợp dùng kèm trà nóng mỗi ngày',
    ],
    packagingSpecs: 'Hũ PET 200g, Túi zip 250g, 500g · Thùng sỉ 5kg',
    storageInfo: 'Đậy nắp kín sau khi sử dụng, bảo quản nơi mát. Hạn sử dụng 09 tháng.',
    origin: '',
    priceVnd: 115000,
    priceUnit: 'Túi 250g',
    imageUrl: 'botanical:vo-buoi',
    isFeatured: false,
    updatedAt: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'prod-mang-cau',
    slug: 'mang-cau-xiem-say-deo',
    name: 'Mãng cầu xiêm sấy dẻo',
    fruitCategory: 'Mãng cầu',
    flavor: 'Nguyên bản',
    shortDescription:
      'Thịt mãng cầu xiêm trắng ngà dẻo mịn, vị chua thanh đặc trưng hòa quyện hậu ngọt tự nhiên.',
    fullDescription:
      'Chế biến từ những trái mãng cầu xiêm tươi vùng Đồng bằng Sông Cửu Long tách hạt tỉ mỉ, múi mãng cầu được sấy dẻo chậm để bảo tồn vitamin C, chất xơ và hương vị chua thanh dịu nhẹ khó quên.',
    ingredients: '',
    highlights: [
      'Thớ thịt dẻo mịn, đã tách bỏ phần lớn hạt tiện lợi',
      'Vị chua ngọt hài hòa tự nhiên, giàu vitamin C',
      'Dòng sản phẩm đặc sản được thị trường xuất khẩu đánh giá cao',
    ],
    packagingSpecs: 'Túi zip 200g, 500g · Đóng gói xuất khẩu theo yêu cầu',
    storageInfo:
      'Bảo quản nơi khô thoáng hoặc ngăn mát tủ lạnh. Hạn sử dụng 08 tháng.',
    origin: '',
    priceVnd: 155000,
    priceUnit: 'Túi 250g',
    imageUrl: 'botanical:mang-cau',
    isFeatured: false,
    updatedAt: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'prod-oi-say-deo',
    slug: 'oi-hong-say-deo',
    name: 'Ổi hồng sấy dẻo',
    fruitCategory: 'Ổi',
    flavor: 'Ít đường',
    shortDescription:
      'Siêu trái cây giàu Vitamin C vượt trội, vị chua thanh dịu nhẹ quyện hậu ngọt đặc trưng cùng sắc hồng tự nhiên bắt mắt.',
    fullDescription:
      'Ổi hồng sấy dẻo sở hữu hàm lượng Vitamin C vượt trội cùng hương vị chua thanh dịu nhẹ chuyển dần sang hậu ngọt đặc trưng sau khi sấy cô đặc. Sắc hồng tự nhiên của ruột ổi mang đến vẻ ngoài cuốn hút và hương vị mới lạ được ưa chuộng tại thị trường châu Âu và Mỹ.',
    ingredients:
      'Ổi hồng (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Hàm lượng Vitamin C vượt trội hơn hẳn cam và chanh',
      'Vị chua nhẹ tinh tế cùng hậu ngọt đậm đà đặc trưng',
      'Sắc hồng tự nhiên đẹp mắt, hấp dẫn vị giác',
      'Hỗ trợ đóng gói OEM/ODM bán lẻ và thùng sỉ 20 kg xuất khẩu',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 135000,
    priceUnit: 'Túi 250g',
    imageUrl: '/assets/aistudio/image_78bbfaaf.png',
    galleryImages: ['/assets/aistudio/image_78bbfaaf.png'],
    isFeatured: true,
    updatedAt: '2026-12-14T18:40:00.000Z',
  },
  {
    id: 'prod-cam-say-deo',
    slug: 'cam-say-deo-dang-lat',
    name: 'Cam sấy dẻo (dạng lát)',
    fruitCategory: 'Cam',
    flavor: 'Ít đường',
    shortDescription:
      'Hơn cả trái cây — trải nghiệm cam Navel nhập khẩu cô đặc dưỡng chất, ăn trọn cả vỏ không đắng cùng sắc cam rực rỡ tự nhiên.',
    fullDescription:
      'Chế biến từ cam Navel tươi nhập khẩu từ Úc và sản xuất tại Việt Nam. Công nghệ sấy nhiệt độ thấp giữ trọn màu cam rực rỡ, hương tinh dầu thơm dịu và xử lý khéo léo để có thể thưởng thức trọn vẹn cả phần ruột lẫn vỏ cam không bị đắng.',
    ingredients:
      'Cam (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Nguồn cam Navel tươi nhập khẩu từ Úc, sản xuất tại Việt Nam',
      'Xử lý chuẩn xác giúp ăn được 100% cả phần vỏ và ruột cam không bị đắng',
      'Sấy nhiệt độ thấp cô đặc hương vị cam thơm nồng và Vitamin C',
      'Phù hợp nhúng sô-cô-la cao cấp, trang trí bánh ngọt hoặc pha chế trà, cocktail',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Cam tươi nhập khẩu từ Úc, sản xuất tại Việt Nam',
    priceVnd: 145000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/orange_bowl_clean_1797303604660.jpg',
    galleryImages: ['/src/assets/images/orange_bowl_clean_1797303604660.jpg'],
    isFeatured: true,
    updatedAt: '2026-12-14T19:00:00.000Z',
  },
  {
    id: 'prod-du-du-say-deo',
    slug: 'du-du-say-deo',
    name: 'Đu đủ sấy dẻo',
    fruitCategory: 'Đu đủ',
    flavor: 'Ít đường',
    shortDescription:
      'Chín cây, mọng nước và ngọt dịu tự nhiên — từng lát đu đủ mềm dẻo tan nhẹ trong miệng, không xơ cứng, giữ trọn hương vị nhiệt đới hài hòa.',
    fullDescription:
      'Chín cây, mọng nước và ngọt dịu tự nhiên. Đu đủ sấy dẻo là một trong những sản phẩm bán chạy nhất của chúng tôi với kết cấu mềm dẻo tan nhẹ trong miệng, hoàn toàn không xơ. Thu hoạch khi đạt độ chín tối ưu tại các vùng trồng nhiệt đới màu mỡ, sản phẩm mang lại hương vị cân bằng tinh tế phù hợp mọi lứa tuổi.',
    ingredients:
      'Đu đủ (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Đu đủ chín cây tuyển chọn, kết cấu dẻo mềm tan trong miệng, không xơ',
      'Thích hợp làm topping kem, bánh ngọt, ngũ cốc, sữa chua và pha trà',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM hoặc thùng sỉ 20 kg xuất khẩu',
      'Đạt tiêu chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 128000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
    galleryImages: [
      '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
      '/src/assets/images/papaya_pile_clean_1797312265901.jpg',
      '/src/assets/images/papaya_tray_clean_1797312263882.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-14T21:25:00.000Z',
  },
  {
    id: 'prod-mix-nhiet-doi',
    slug: 'trai-cay-say-deo-tong-hop',
    name: 'Hỗn hợp trái cây nhiệt đới sấy dẻo',
    fruitCategory: 'Khác',
    flavor: 'Mật ong & Thảo mộc',
    shortDescription:
      'Tuyển tập 5 loại trái cây sấy dẻo đặc sản Việt Nam (xoài, thơm, thanh long, mít, vỏ bưởi) trong cùng một hộp quà.',
    fullDescription:
      'Thiết kế dành cho khách hàng muốn trải nghiệm đa dạng hương vị nông sản Việt Nam hoặc làm quà tặng doanh nghiệp. Từng phần trái cây được đóng gói riêng biệt hoặc phối trộn hài hòa, cân đối khẩu vị.',
    ingredients: '',
    highlights: [
      'Đa dạng sắc màu và hương vị từ 5 loại quả đặc sản',
      'Bao bì trang nhã, sẵn sàng làm quà biếu lễ Tết và hội nghị',
      'Hỗ trợ thiết kế nhãn riêng (OEM/ODM) cho doanh nghiệp',
    ],
    packagingSpecs: 'Hộp quà 500g (5 gói x 100g) · Túi mix 300g',
    storageInfo: 'Nơi khô ráo, thoáng mát. Hạn sử dụng 08 tháng.',
    origin: '',
    priceVnd: null,
    priceUnit: 'Hộp quà 500g (Báo giá theo số lượng)',
    imageUrl: '/src/assets/images/hero_le_trung_thien_1796193456495.jpg',
    isFeatured: false,
    updatedAt: '2026-11-20T09:00:00.000Z',
  },
];

export const SEED_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-01',
    supplierName: 'Hợp tác xã Xoài Cát Chu Mỹ Xương',
    supplierType: 'Hợp tác xã',
    contactName: 'Ông Võ Thanh Tùng',
    phone: '0918 452 310',
    address: 'Ấp Mỹ Thạnh, Xã Mỹ Xương, Huyện Cao Lãnh',
    province: 'Đồng Tháp',
    growingRegion: 'Vùng chuyên canh xoài Cao Lãnh',
    fruitType: 'Xoài',
    supplyVolume: '3.5 tấn/ngày',
    expectedPriceVnd: 24500,
    harvestSeason: 'Tháng 2 – Tháng 5 & vụ nghịch Tháng 9 – Tháng 11',
    qualityGrade: 'Loại 1 VietGAP · Độ Brix ≥ 15% · Trái 350–450g, da vàng đều',
    imageUrl: '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
    notes: 'Nguồn ổn định quanh năm, có xe tải lạnh giao hàng về xưởng.',
    createdBy: 'Hệ thống',
    updatedAt: '2026-11-22T08:30:00.000Z',
  },
  {
    id: 'sup-02',
    supplierName: 'Trang trại Thanh Long Sạch Hàm Thuận',
    supplierType: 'Trang trại VietGAP',
    contactName: 'Bà Nguyễn Thị Kim Ngân',
    phone: '0907 623 891',
    address: 'Thôn Lập Đức, Xã Tân Lập, Huyện Hàm Thuận Nam',
    province: 'Bình Thuận',
    growingRegion: 'Vùng thanh long Hàm Thuận Nam',
    fruitType: 'Thanh long',
    supplyVolume: '4.0 tấn/ngày',
    expectedPriceVnd: 16500,
    harvestSeason: 'Quanh năm (chính vụ Tháng 5 – Tháng 9, chong đèn Tháng 10 – Tháng 4)',
    qualityGrade: 'Ruột đỏ H14 · Trái ≥ 400g · Không dư lượng thuốc BVTV',
    imageUrl: '/src/assets/images/product_thanh_long_say_deo_1796193456071.jpg',
    notes: 'Đã ký biên bản ghi nhớ thu mua định kỳ hàng tuần.',
    createdBy: 'Hệ thống',
    updatedAt: '2026-11-21T14:15:00.000Z',
  },
  {
    id: 'sup-03',
    supplierName: 'Vựa Mít Nghệ & Mít Thái Cai Lậy',
    supplierType: 'Thương lái',
    contactName: 'Anh Trần Quốc Bảo',
    phone: '0939 114 782',
    address: 'Quốc lộ 1A, Xã Nhị Quý, Thị xã Cai Lậy',
    province: 'Tiền Giang',
    growingRegion: 'Cai Lậy – Cái Bè',
    fruitType: 'Mít',
    supplyVolume: '2.2 tấn/ngày',
    expectedPriceVnd: 21000,
    harvestSeason: 'Quanh năm, sản lượng cao nhất Tháng 4 – Tháng 8',
    qualityGrade: 'Mít nghệ & Mít Thái loại A · Múi dày vàng đậm, không xơ đen',
    imageUrl: '/src/assets/images/product_mit_say_deo_1796193457306.jpg',
    notes: 'Hỗ trợ phân loại tại vựa trước khi vận chuyển.',
    createdBy: 'Hệ thống',
    updatedAt: '2026-11-19T11:00:00.000Z',
  },
  {
    id: 'sup-04',
    supplierName: 'Nhà vườn Thơm Queen Cầu Đúc',
    supplierType: 'Nhà vườn',
    contactName: 'Chú Lê Văn Hai',
    phone: '0983 209 554',
    address: 'Xã Hỏa Tiến, TP. Vị Thanh',
    province: 'Hậu Giang',
    growingRegion: 'Vùng khóm Cầu Đúc Vị Thanh',
    fruitType: 'Thơm (Dứa)',
    supplyVolume: '1.8 tấn/ngày',
    expectedPriceVnd: 12500,
    harvestSeason: 'Tháng 3 – Tháng 7 & Tháng 11 – Tháng 1',
    qualityGrade: 'Thơm Queen chín 70–80% · Ruột vàng giòn, ít xơ, ngọt đậm',
    imageUrl: '/src/assets/images/pineapple_bowl_clean_1797320779513.jpg',
    notes: 'Thích hợp cho dòng sản phẩm thơm sấy dẻo ít đường cao cấp.',
    createdBy: 'Hệ thống',
    updatedAt: '2026-11-18T16:40:00.000Z',
  },
  {
    id: 'sup-05',
    supplierName: 'HTX Bưởi Da Xanh Châu Thành',
    supplierType: 'Hợp tác xã',
    contactName: 'Cô Phạm Thị Thu Hà',
    phone: '0913 778 245',
    address: 'Ấp Phú Nhơn, Xã Phú Túc, Huyện Châu Thành',
    province: 'Bến Tre',
    growingRegion: 'Vùng bưởi ven sông Tiền',
    fruitType: 'Bưởi',
    supplyVolume: '25 tấn/tháng (vỏ bưởi tươi tuyển chọn)',
    expectedPriceVnd: 14000,
    harvestSeason: 'Quanh năm (rộ vụ Tháng 8 – Tháng 12)',
    qualityGrade: 'Vỏ bưởi da xanh dày, nhiều tinh dầu, không dập nát hay nấm vỏ',
    imageUrl: 'botanical:vo-buoi',
    notes: 'Cung cấp vỏ bưởi sạch đạt chuẩn sơ chế thực phẩm.',
    createdBy: 'Hệ thống',
    updatedAt: '2026-11-17T10:10:00.000Z',
  },
  {
    id: 'sup-06',
    supplierName: 'Nông trại Chanh Dây Cao Nguyên',
    supplierType: 'Trang trại VietGAP',
    contactName: 'Anh Ksor Minh Tuấn',
    phone: '0974 512 639',
    address: 'Xã Xuân Trường, TP. Đà Lạt',
    province: 'Lâm Đồng',
    growingRegion: 'Cao nguyên Cầu Đất – Đà Lạt',
    fruitType: 'Chanh dây',
    supplyVolume: '1.5 tấn/ngày',
    expectedPriceVnd: 26000,
    harvestSeason: 'Tháng 5 – Tháng 12',
    qualityGrade: 'Chanh dây tím Đài Nông 1 · Vỏ căng bóng, hương thơm nồng',
    imageUrl: 'botanical:chanh-day',
    notes: 'Đóng sọt nhựa thoáng khí, giao hàng trong ngày qua chành xe lạnh.',
    createdBy: 'Hệ thống',
    updatedAt: '2026-11-15T09:20:00.000Z',
  },
  {
    id: 'sup-07',
    supplierName: 'Nhà vườn Mãng Cầu Xiêm Tân Phú Đông',
    supplierType: 'Nhà vườn',
    contactName: 'Anh Huỳnh Ngọc Thiện',
    phone: '0945 883 120',
    address: 'Ấp Tân Bình, Xã Phú Thạnh, Huyện Tân Phú Đông',
    province: 'Tiền Giang',
    growingRegion: 'Cù lao Tân Phú Đông',
    fruitType: 'Mãng cầu',
    supplyVolume: '18 tấn/tháng',
    expectedPriceVnd: 29500,
    harvestSeason: 'Tháng 4 – Tháng 10',
    qualityGrade: 'Mãng cầu xiêm gai thưa · Trọng lượng 1.2–2kg/trái, thịt trắng dày',
    imageUrl: 'botanical:mang-cau',
    notes: 'Vườn canh tác hữu cơ, ít sâu bệnh, tỷ lệ thu hồi thịt quả cao.',
    createdBy: 'Hệ thống',
    updatedAt: '2026-11-12T15:00:00.000Z',
  },
];

export const SEED_COST_SHEETS: ProductCostSheet[] = [
  {
    id: 'cost-xoai-250g',
    title: 'Xoài sấy dẻo nguyên bản (Túi 250g)',
    linkedProductId: 'prod-xoai-nguyen-ban',
    unitLabel: 'Túi 250g',
    packageWeightGrams: 250,
    freshFruitName: 'Xoài cát tươi (Cao Lãnh)',
    freshFruitPricePerKg: 24500,
    conversionRateKg: 6.5,
    additives: [
      {id: 'add-duong', name: 'Đường mía tinh luyện', costPerKgOutputVnd: 12000},
      {id: 'add-chanh', name: 'Acid citric giữ màu tự nhiên', costPerKgOutputVnd: 3500},
    ],
    packagingCostPerUnitVnd: 5500,
    laborCostPerKgOutputVnd: 28000,
    energyAndOverheadPerKgOutputVnd: 24000,
    otherCosts: [
      {id: 'ext-vanchuyen', name: 'Vận chuyển & hao hụt đóng gói', costPerUnitVnd: 2500},
    ],
    taxVatPercent: 8,
    taxCorporatePercent: 20,
    taxOtherPercent: 0,
    targetMarginPercent: 22,
    manualSellingPriceVnd: 135000,
    notes:
      'Bảng tính mẫu cho 1 túi thành phẩm 250g. Bạn có thể sửa trực tiếp mọi thông số hoặc tạo bảng tính mới.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-11-22T09:00:00.000Z',
  },
];

export const SEED_PROCUREMENT_FRUITS: ProcurementFruit[] = [
  {
    id: 'proc-xoai-dai-loan',
    fruitGroup: 'Xoài',
    varietyName: 'Xoài Đài Loan',
    purchasePriceVnd: 22000,
    unit: 'kg',
    qualityGrade: 'Loại 1 · Trái 450g+, thịt dày giòn ráo',
    region: 'Đồng Tháp / Tiền Giang',
    status: 'Đang thu mua',
    notes: 'Thu mua cắt má làm xoài sấy dẻo nguyên bản & muối ớt.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'proc-xoai-keo',
    fruitGroup: 'Xoài',
    varietyName: 'Xoài Keo',
    purchasePriceVnd: 18500,
    unit: 'kg',
    qualityGrade: 'Loại 1 · Hườm chín, ít xơ',
    region: 'An Giang / Đồng Tháp',
    status: 'Đang thu mua',
    notes: 'Phù hợp dòng xoài sấy vị chua ngọt tự nhiên.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'proc-xoai-cat-chu',
    fruitGroup: 'Xoài',
    varietyName: 'Xoài Cát Chu',
    purchasePriceVnd: 26500,
    unit: 'kg',
    qualityGrade: 'Loại 1 VietGAP · Độ Brix ≥ 15%',
    region: 'Cao Lãnh – Đồng Tháp',
    status: 'Đang thu mua',
    notes: 'Hương thơm đậm, dẻo mịn cho dòng cao cấp.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'proc-thanh-long-do',
    fruitGroup: 'Thanh long',
    varietyName: 'Thanh long ruột đỏ',
    purchasePriceVnd: 17000,
    unit: 'kg',
    qualityGrade: 'Ruột đỏ H14 · Trái ≥ 400g',
    region: 'Hàm Thuận Nam – Bình Thuận',
    status: 'Đang thu mua',
    notes: 'Màu đỏ tím tự nhiên, không dập úng.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'proc-mit-thai',
    fruitGroup: 'Mít',
    varietyName: 'Mít Thái siêu sớm',
    purchasePriceVnd: 21000,
    unit: 'kg',
    qualityGrade: 'Loại A · Múi dày vàng đậm, không xơ đen',
    region: 'Cai Lậy – Tiền Giang',
    status: 'Đang thu mua',
    notes: 'Ưu tiên trái chín cây 75–80%.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'proc-thom-queen',
    fruitGroup: 'Thơm (Dứa)',
    varietyName: 'Thơm Queen (Khóm Cầu Đúc)',
    purchasePriceVnd: 13000,
    unit: 'kg',
    qualityGrade: 'Chín 70–80% · Ruột vàng giòn, ngọt đậm',
    region: 'Vị Thanh – Hậu Giang',
    status: 'Đang thu mua',
    notes: 'Chuyên làm thơm sấy dẻo ít đường.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'proc-buoi-da-xanh',
    fruitGroup: 'Bưởi',
    varietyName: 'Bưởi Da Xanh (thu mua vỏ)',
    purchasePriceVnd: 14500,
    unit: 'kg',
    qualityGrade: 'Vỏ dày nhiều tinh dầu, sạch nấm',
    region: 'Châu Thành – Bến Tre',
    status: 'Đang thu mua',
    notes: 'Thu mua vỏ tươi đạt chuẩn sơ chế thực phẩm.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'proc-mang-cau-xiem',
    fruitGroup: 'Mãng cầu',
    varietyName: 'Mãng cầu Xiêm',
    purchasePriceVnd: 29500,
    unit: 'kg',
    qualityGrade: 'Gai thưa · Trái 1.2–2kg, thịt trắng dày',
    region: 'Tân Phú Đông – Tiền Giang',
    status: 'Đang thu mua',
    notes: 'Tỷ lệ thu hồi thịt quả cao.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'proc-chanh-day-tim',
    fruitGroup: 'Chanh dây',
    varietyName: 'Chanh dây tím Đài Nông 1',
    purchasePriceVnd: 26000,
    unit: 'kg',
    qualityGrade: 'Vỏ căng bóng, hương thơm nồng',
    region: 'Đà Lạt – Lâm Đồng',
    status: 'Đang thu mua',
    notes: 'Chuyên lấy dịch chanh dây và vỏ sấy dẻo.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
];

export const SEED_PRODUCTS_BY_ID: Record<string, Product> = Object.fromEntries(
  SEED_PRODUCTS.map((p) => [p.id, p]),
);

export function compressImageFileToDataUrl(
  file: File,
  maxBytes = 135_000,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
      img.onload = async () => {
        const maxDim = maxBytes <= 180_000 ? 800 : 900;
        let {width, height} = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Không thể xử lý ảnh.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        await drawCompanyWatermarkOnCanvas(ctx, width, height);

        for (const q of [0.78, 0.64, 0.5, 0.38]) {
          const candidate = canvas.toDataURL('image/jpeg', q);
          if (candidate.length <= maxBytes) {
            resolve(candidate);
            return;
          }
        }

        const smallCanvas = document.createElement('canvas');
        smallCanvas.width = Math.max(320, Math.round(width * 0.72));
        smallCanvas.height = Math.max(240, Math.round(height * 0.72));
        const sCtx = smallCanvas.getContext('2d');
        if (sCtx) {
          sCtx.fillStyle = '#FFFFFF';
          sCtx.fillRect(0, 0, smallCanvas.width, smallCanvas.height);
          sCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
          const smallest = smallCanvas.toDataURL('image/jpeg', 0.55);
          if (smallest.length <= maxBytes) {
            resolve(smallest);
            return;
          }
        }

        resolve(canvas.toDataURL('image/jpeg', 0.38));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
