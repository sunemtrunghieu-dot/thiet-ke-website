import {drawCompanyWatermarkOnCanvas} from '../utils/watermark';
import type {
  CompanyInfo,
  NewsArticle,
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
  email: 'dr.thien@letrungthien.com',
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
    'Le Trung Thien — letrungthien.com is the official website of the manufacturer Le Trung Thien Ltd., Co.',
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
      '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
      '/src/assets/images/mango_bulk_pack_clean_1797300636887.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-15T08:45:00.000Z',
  },
  {
    id: 'prod-thanh-long',
    slug: 'thanh-long-ruot-do-say-deo-khong-duong',
    name: 'Thanh long ruột đỏ sấy dẻo không đường',
    fruitCategory: 'Thanh long',
    flavor: 'Nguyên bản',
    shortDescription:
      'Sắc đỏ rực rỡ. Đậm vị tự nhiên. Thuần khiết 100% trái cây — chế biến từ thịt quả thanh long ruột đỏ tươi không thêm đường, không phụ gia tạo ngọt.',
    fullDescription:
      'Sắc đỏ rực rỡ. Đậm vị tự nhiên. Thuần khiết 100% trái cây. Được chế biến từ nguồn thanh long ruột đỏ tươi tuyển chọn với công nghệ sấy nhiệt độ thấp tiên tiến, sản phẩm giữ nguyên sắc đỏ tím rực rỡ tự nhiên, vị ngọt đậm đà hơn hẳn giống ruột trắng cùng hạt đen giòn nhẹ giàu axit béo thiết yếu và chất xơ.',
    ingredients:
      'Thịt quả thanh long ruột đỏ (100%), chất chống oxy hóa (sodium metabisulfite – INS 223, tùy chọn).',
    highlights: [
      'Màu sắc & hương vị đậm đà: Vị đậm hơn giống ruột trắng cùng sắc đỏ tím rực rỡ tự nhiên',
      '100% thuần khiết & cô đặc: Từ thanh long ruột đỏ tươi, không thêm đường hay phụ gia tạo ngọt',
      'Kết cấu giòn nhẹ giàu dinh dưỡng: Hạt nhỏ li ti cung cấp chất xơ và axit béo thiết yếu',
      'Chứng nhận quốc tế BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 125000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/red_dragon_bowl_clean_1797576572164.jpg',
    galleryImages: [
      '/src/assets/images/red_dragon_bowl_clean_1797576572164.jpg',
      '/src/assets/images/red_dragon_slices_clean_1797576572540.jpg',
      '/src/assets/images/red_dragon_packs_clean_1797576573196.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-16T06:00:00.000Z',
  },
  {
    id: 'prod-thanh-long-trang',
    slug: 'thanh-long-ruot-trang-say-deo-khong-duong',
    name: 'Thanh long ruột trắng sấy dẻo không đường',
    fruitCategory: 'Thanh long',
    flavor: 'Nguyên bản',
    shortDescription:
      'Cô đặc bởi Thiên nhiên, Không đường theo Lựa chọn! Chế biến từ thanh long ruột trắng tươi vùng nắng gió không thêm đường, không phụ gia nhân tạo.',
    fullDescription:
      'Cô đặc bởi Thiên nhiên, Không đường theo Lựa chọn! Được chế biến hoàn toàn từ thịt quả thanh long ruột trắng tươi không phụ gia nhân tạo, sản phẩm giữ nguyên hương vị thanh mát thuần khiết cùng hàm lượng dưỡng chất cô đặc với tỷ lệ thu hồi dưới 10%. Hàng ngàn hạt đen li ti tạo nên độ giòn nhẹ thú vị, cung cấp chất xơ thực phẩm và axit béo thiết yếu.',
    ingredients:
      '100% thịt quả thanh long ruột trắng tươi — không thêm đường, không phụ gia nhân tạo.',
    highlights: [
      'Không thêm đường: Thanh long ruột trắng sấy dẻo hoàn toàn tự nhiên, không phụ gia',
      'Tinh túy cô đặc: Tỷ lệ thu hồi dưới 10% lưu giữ trọn vẹn dưỡng chất từ trái cây mọng nước',
      'Kết tinh từ vùng đất khô hạn: Quả ngọt thanh mát lành trưởng thành từ vùng nắng gió',
      'Giòn nhẹ giàu dưỡng chất: Hạt thanh long giòn nhẹ cung cấp chất xơ và axit béo thiết yếu',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 125000,
    priceUnit: 'Túi 250g',
    imageUrl: '/assets/aistudio/image_b64c9796.png',
    galleryImages: ['/assets/aistudio/image_b64c9796.png'],
    isFeatured: true,
    updatedAt: '2026-12-16T06:10:00.000Z',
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
    updatedAt: '2026-12-16T05:00:00.000Z',
  },
  {
    id: 'prod-vo-buoi',
    slug: 'vo-buoi-say-deo-giam-the',
    name: 'Vỏ bưởi sấy dẻo cao cấp',
    fruitCategory: 'Vỏ bưởi',
    flavor: 'Ít đường',
    shortDescription:
      'Một miếng là tin, quá ngon để quên — giàu tinh dầu bưởi thanh mát tự nhiên, vị chua ngọt hài hòa cùng hàm lượng chất xơ dồi dào.',
    fullDescription:
      'Trong nhiều thế kỷ, vỏ bưởi đã được trân trọng trong y học cổ truyền và ẩm thực thực dưỡng. Lê Trung Thiên tự hào là một trong số ít đơn vị tại Việt Nam sản xuất Vỏ bưởi sấy dẻo bằng phương pháp chế biến đặc biệt phát triển từ dự án nghiên cứu hợp tác tài trợ bởi VLIR-UOS (Bỉ), tạo nên hương vị chua ngọt dễ chịu, mùi thơm tinh dầu thanh mát và giá trị dinh dưỡng nổi bật.',
    ingredients:
      'Vỏ bưởi (87,7%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Sức hút tại châu Á và thị trường quốc tế: được ưa chuộng rộng rãi tại châu Á và châu Âu',
      'Trải nghiệm "thử là mê" với sự hòa quyện tinh tế giữa độ dẻo, vị ngọt và chua nhẹ',
      'Giàu tinh dầu tự nhiên mang lại cảm giác the mát, dịu nhẹ cổ họng',
      'Giàu chất xơ thực phẩm, pectin và chất chống oxy hóa bảo vệ tế bào',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 12 kg (4 kg × 3 túi PE)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 115000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/pomelo_peel_bowl_clean_1797576568908.jpg',
    galleryImages: ['/src/assets/images/pomelo_peel_bowl_clean_1797576568908.jpg'],
    isFeatured: false,
    updatedAt: '2026-12-16T05:10:00.000Z',
  },
  {
    id: 'prod-vo-buoi-chanh-day',
    slug: 'soft-dried-pomelo-peel-with-passion-fruit',
    name: 'Vỏ bưởi sấy dẻo vị chanh dây',
    nameEn: 'SOFT DRIED POMELO PEEL WITH PASSION FRUIT',
    fruitCategory: 'Vỏ bưởi',
    flavor: 'Ít đường',
    shortDescription:
      'Sự kết hợp độc đáo giữa vỏ bưởi giàu chất xơ, tinh dầu thanh mát và vị chua thơm nhiệt đới của nước ép chanh dây tự nhiên.',
    shortDescriptionEn:
      'A refreshing fusion of fiber-rich, aromatic pomelo peel infused with tangy natural passion fruit juice and gentle low-sugar chewiness.',
    fullDescription:
      'Vỏ bưởi sấy dẻo vị chanh dây Lê Trung Thiên là sự hòa quyện tinh tế giữa lớp vỏ bưởi tươi tuyển chọn tại Việt Nam giàu pectin, chất xơ và flavonoid (naringin) với hương thơm nồng nàn, vị chua thanh quyến rũ của nước ép chanh dây chín. Ứng dụng công nghệ sấy tiên tiến phát triển từ dự án nghiên cứu hợp tác tài trợ bởi VLIR-UOS (Bỉ), sản phẩm giữ trọn độ dẻo mềm dễ ăn, vị chua ngọt hài hòa cùng hàm lượng tinh dầu và vitamin tự nhiên vượt trội.',
    fullDescriptionEn:
      'Le Trung Thien Soft Dried Pomelo Peel with Passion Fruit blends carefully selected Vietnamese pomelo peel—naturally rich in pectin, dietary fiber, and naringin flavonoids—with the vibrant, tangy aroma of real passion fruit juice. Crafted using advanced drying technology developed from a collaborative research project funded by VLIR-UOS (Belgium), each piece delivers a tender chewy texture, balanced sweet-tart flavor, and refreshing essential oils.',
    ingredients:
      'Vỏ bưởi (87,7%), nước ép chanh dây, đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    ingredientsEn:
      'Pomelo peel (87.7%), passion fruit juice, sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), and antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'Kết hợp vỏ bưởi tươi (87,7%) và nước ép chanh dây tự nhiên — thơm thanh, chua ngọt dịu nhẹ',
      'Giàu chất xơ thực phẩm, pectin và polyphenol (naringin) hỗ trợ tiêu hóa và tim mạch',
      'Bổ sung vitamin và hương vị nhiệt đới tươi mát từ chanh dây, giúp tăng đề kháng',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM (túi zip, túi giấy kraft) hoặc thùng sỉ 12 kg xuất khẩu',
    ],
    highlightsEn: [
      'Crafted from 87.7% pomelo peel infused with real passion fruit juice for a bright sweet-tart flavor',
      'Rich in dietary fiber, pectin, and polyphenols (naringin) to support digestion and heart health',
      'Enhanced with natural passion fruit vitamins and tropical citrus aroma to support immunity',
      'Available in retail OEM/ODM zipper or kraft bags and 12 kg export bulk cartons',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft, hũ/hộp OEM/ODM · Thùng sỉ 12 kg (4 kg × 3 túi PE)',
    packagingSpecsEn:
      'Retail packaging: Zipper bags, kraft paper bags, jars/boxes (OEM/ODM) · Bulk packing: Carton 12 kg (4 kg × 3 PE bags)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    storageInfoEn:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Việt Nam',
    originEn: 'Vietnam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    priceUnitEn: '250g pouch',
    imageUrl: '/assets/aistudio/image_53d4aaa1.png',
    galleryImages: ['/assets/aistudio/image_53d4aaa1.png'],
    isFeatured: true,
    updatedAt: '2026-12-23T20:10:00.000Z',
  },
  {
    id: 'prod-mang-cau',
    slug: 'mang-cau-xiem-say-deo',
    name: 'Mãng cầu xiêm sấy dẻo',
    fruitCategory: 'Mãng cầu',
    flavor: 'Ít đường',
    shortDescription:
      'Ngọt thanh dịu nhẹ, đậm đà bản sắc nhiệt đới — siêu trái cây giàu vitamin C và chất chống oxy hóa, cân bằng tinh tế giữa vị chua thanh và ngọt dịu tự nhiên.',
    fullDescription:
      'Ngọt thanh dịu nhẹ, đậm đà bản sắc nhiệt đới. Mãng cầu xiêm sấy dẻo lưu giữ dưỡng chất thiết yếu từ trái mãng cầu tươi cùng sự hòa quyện tinh tế giữa vị cam chanh, dâu tây và thơm, mang lại kết cấu dẻo mềm cao cấp và hậu vị quyến rũ khó quên.',
    ingredients:
      'Mãng cầu xiêm (95,7%), đường (bao gồm đường trắng và dextrose monohydrate), muối, chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Danh tiếng siêu trái cây hỗ trợ tăng cường miễn dịch và chống oxy hóa mạnh mẽ',
      'Vị ngọt dịu cân bằng tinh tế nét chua thanh đặc trưng của mãng cầu xiêm',
      'Kết cấu dẻo mềm kiểm soát độ ẩm chuẩn xác cho phân khúc bán lẻ và quà tặng cao cấp',
      'Đóng gói bán lẻ OEM/ODM hoặc thùng sỉ 20 kg chuẩn BRC, ISO 22000, Halal, Kosher, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (2,5 kg × 8 túi PE; 5 kg × 4 túi PE)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 155000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/soursop_bowl_clean_1797576570963.jpg',
    galleryImages: ['/src/assets/images/soursop_bowl_clean_1797576570963.jpg'],
    isFeatured: true,
    updatedAt: '2026-12-16T05:30:00.000Z',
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
    id: 'prod-oi-trang-say-deo',
    slug: 'oi-trang-say-deo',
    name: 'Ổi trắng sấy dẻo',
    fruitCategory: 'Ổi',
    flavor: 'Ít đường',
    shortDescription:
      'Siêu trái cây giàu Vitamin C đỉnh cao, cô đặc tự nhiên — vị chua thanh nhẹ quyện hậu ngọt đặc trưng, mang đến trải nghiệm mới lạ đầy cuốn hút.',
    fullDescription:
      'Ổi trắng sấy dẻo cao cấp sở hữu hàm lượng Vitamin C vượt trội hàng đầu (cao hơn hẳn cam và chanh). Loại trái cây nhiệt đới này mang dấu ấn hương vị độc đáo với nét chua thanh dịu nhẹ chuyển dần sang hậu ngọt đặc trưng sau khi sấy cô đặc, tạo nên trải nghiệm mới lạ đầy cuốn hút tại thị trường EU và Mỹ.',
    ingredients:
      'Ổi trắng (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Hàm lượng Vitamin C vượt trội: Cao hơn hẳn cam và chanh',
      'Hương vị đặc trưng: Nét chua thanh dịu nhẹ quyện cùng hậu ngọt đặc trưng sau khi sấy cô đặc',
      'Hương vị mới lạ đầy sức hút: Khơi gợi sự hứng thú tại thị trường EU và Mỹ',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM và thùng sỉ 20 kg xuất khẩu',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: 135000,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/white_guava_bowl_clean_1797578621000.jpg',
    galleryImages: [
      '/src/assets/images/white_guava_bowl_clean_1797578621000.jpg',
      '/src/assets/images/white_guava_orchard_clean_1797578620335.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-17T23:25:00.000Z',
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
    galleryImages: [
      '/src/assets/images/orange_bowl_clean_1797303604660.jpg',
      '/assets/aistudio/image_78897620.png',
    ],
    isFeatured: true,
    updatedAt: '2026-12-23T19:56:00.000Z',
  },
  {
    id: 'prod-du-du-say-deo',
    slug: 'du-du-say-deo',
    name: 'Đu đủ sấy dẻo',
    nameEn: 'SOFT DRIED PAPAYA',
    fruitCategory: 'Đu đủ',
    flavor: 'Ít đường',
    shortDescription:
      'Chín cây, mọng nước và ngọt dịu tự nhiên — từng lát đu đủ mềm dẻo tan nhẹ trong miệng, không xơ cứng, giữ trọn hương vị nhiệt đới hài hòa.',
    shortDescriptionEn:
      'Tree-ripened, juicy, and naturally sweet — tender, melt-in-your-mouth texture with zero fibrous feel and balanced tropical flavor.',
    fullDescription:
      'Chín cây, mọng nước và ngọt dịu tự nhiên. Đu đủ sấy dẻo là một trong những sản phẩm bán chạy nhất của chúng tôi với kết cấu mềm dẻo tan nhẹ trong miệng, hoàn toàn không xơ. Thu hoạch khi đạt độ chín tối ưu tại các vùng trồng nhiệt đới màu mỡ, sản phẩm mang lại hương vị cân bằng tinh tế phù hợp mọi lứa tuổi.',
    fullDescriptionEn:
      'Tree-ripened, juicy, and naturally sweet. Soft Dried Papaya is one of our best-selling products. This premium snack features a tender, melt-in-your-mouth texture with zero fibrous feel. Harvested at peak ripeness in rich tropical regions, it offers a beautifully balanced flavor across global markets.',
    ingredients:
      'Đu đủ (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    ingredientsEn:
      'Papaya (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'Đu đủ chín cây tuyển chọn, kết cấu dẻo mềm tan trong miệng, không xơ',
      'Thích hợp làm topping kem, bánh ngọt, ngũ cốc, sữa chua và pha trà',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM hoặc thùng sỉ 20 kg xuất khẩu',
      'Đạt tiêu chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    highlightsEn: [
      'Tree-ripened, juicy, and naturally sweet with zero fibrous feel',
      'Ideal for ice cream/pastry toppings, cereals, yogurt, tea infusions, or chocolate dipping',
      'Retail OEM/ODM bags and 20 kg bulk wholesale cartons available',
      'Certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    packagingSpecsEn:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    storageInfoEn:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Việt Nam',
    originEn: 'Vietnam',
    priceVnd: 128000,
    priceUnit: 'Túi 250g',
    priceUnitEn: '250g pouch',
    imageUrl: '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
    galleryImages: [
      '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
      '/src/assets/images/papaya_pile_clean_1797312265901.jpg',
      '/src/assets/images/papaya_tray_clean_1797312263882.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-23T20:50:00.000Z',
  },
  {
    id: 'prod-mix-nhiet-doi',
    slug: 'trai-cay-say-deo-tong-hop',
    name: 'Trái cây sấy dẻo Mix',
    fruitCategory: 'Khác',
    flavor: 'Ít đường',
    shortDescription:
      'Sự kết hợp sống động của 5 loại trái cây nhiệt đới được yêu thích nhất: xoài, mít, thơm, chanh dây và đu đủ — giàu dưỡng chất tự nhiên và hương vị nhiệt đới rực rỡ.',
    fullDescription:
      'Trái cây sấy dẻo Mix là sự kết hợp sống động của những loại trái cây nhiệt đới được yêu thích nhất gồm xoài, mít, thơm, chanh dây và đu đủ. Mỗi lát quả góp phần tạo nên vị ngọt dịu, hương thơm quyến rũ và kết cấu dẻo mềm riêng biệt, hòa quyện thành một tổng thể hài hòa đánh thức mọi giác quan.',
    ingredients:
      'Xoài (18,6%), Mít (18,9%), Thơm (18,0%), Chanh dây (18,7%), Đu đủ (18,9%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Phối trộn 5 loại trái cây nhiệt đới đặc sản: xoài, mít, thơm, chanh dây, đu đủ',
      'Giàu chất xơ thực phẩm, vitamin C, khoáng chất và chất chống oxy hóa tự nhiên',
      'Đóng gói bán lẻ OEM/ODM hoặc thùng sỉ 20 kg (2,5 kg × 8 túi PE; 5 kg × 4 túi PE)',
      'Đạt tiêu chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (2,5 kg × 8 túi PE; 5 kg × 4 túi PE)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/mix_fruits_bowl_clean_1797576571330.jpg',
    galleryImages: ['/src/assets/images/mix_fruits_bowl_clean_1797576571330.jpg'],
    isFeatured: true,
    updatedAt: '2026-12-16T05:20:00.000Z',
  },
  {
    id: 'prod-dua-say-gion',
    slug: 'dua-say-gion',
    name: 'Dừa sấy giòn (100% Không chiên dầu)',
    fruitCategory: 'Khác',
    flavor: 'Nguyên bản',
    shortDescription:
      '100% không chiên dầu — quy trình sấy đặc biệt tạo độ giòn rụm thanh nhẹ, vị béo bùi tự nhiên từ 92,2% thịt dừa tươi cùng nguồn MCT và chất xơ dồi dào.',
    fullDescription:
      'Thay vì chiên ngập dầu hay chiên chân không, Dừa sấy giòn Lê Trung Thiên được chế biến bằng quy trình sấy đặc biệt 100% không chiên dầu, mang lại kết cấu giòn rụm thanh nhẹ không ngấy dầu. Từng lát cơm dừa Bến Tre tuyển chọn giữ trọn vị béo bùi tự nhiên, hương thơm nồng nàn cùng nguồn chất béo chuỗi trung bình (MCT) và chất xơ thực phẩm dồi dào.',
    ingredients:
      'Thịt quả dừa (92,2%), đường (bao gồm đường trắng và dextrose monohydrate), muối, chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      '100% không chiên dầu: Sấy bằng quy trình đặc biệt thay cho chiên ngập dầu hoặc chiên chân không',
      'Giòn rụm thanh nhẹ, đậm đà hương dừa Bến Tre tự nhiên với 92,2% thịt quả dừa',
      'Giàu chất béo chuỗi trung bình (MCT) tự nhiên và chất xơ thực phẩm hỗ trợ tiêu hóa',
      'Thích hợp ăn liền hoặc làm topping cho sữa chua, kem, ngũ cốc, salad và hạt dinh dưỡng',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 12 kg (đóng gói kèm túi PE bên trong)',
    storageInfo:
      '12 tháng kể từ ngày sản xuất. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp; đóng kín túi sau khi mở để giữ độ giòn.',
    origin: 'Việt Nam',
    priceVnd: 130000,
    priceUnit: 'Túi 150g',
    imageUrl: '/src/assets/images/coconut_chips_bowl_clean_1797577258503.jpg',
    galleryImages: [
      '/src/assets/images/coconut_chips_bowl_clean_1797577258503.jpg',
      '/src/assets/images/coconut_chips_slices_clean_1797577259905.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-17T08:00:00.000Z',
  },
  {
    id: 'prod-chuoi-socola',
    slug: 'chuoi-say-deo-nhung-socola',
    name: 'Chuối sấy dẻo nhúng sô-cô-la',
    fruitCategory: 'Khác',
    flavor: 'Nguyên bản',
    shortDescription:
      'Sự tái hiện tinh tế của món ăn vặt nhiệt đới truyền thống — chuối chín sấy dẻo mềm mịn nhúng một nửa trong sô-cô-la đen nguyên chất 32%.',
    fullDescription:
      'Chuối sấy dẻo nhúng sô-cô-la là sự tái hiện tinh tế của món ăn vặt nhiệt đới truyền thống. Đội ngũ R&D của Lê Trung Thiên tuyển chọn những trái chuối chín tới, sấy nhẹ để giữ nguyên kết cấu mềm mịn và vị ngọt tự nhiên, sau đó nhúng một nửa trong sô-cô-la đen nguyên chất. Kết quả là sự hòa quyện êm dịu nhưng đầy tinh tế giữa vị ngọt béo, mượt mà và thơm nhẹ mùi ca cao — lý tưởng cho người yêu thích tráng miệng mới lạ và đích thực.',
    ingredients:
      'Chuối sấy dẻo (68%) (chuối, chất chống oxy hóa (sodium metabisulfite – INS 223)); Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).',
    highlights: [
      'Kết hợp hài hòa 68% chuối sấy dẻo mềm mịn và 32% sô-cô-la đen nguyên chất',
      'Hương vị mượt mà, ngọt dịu, đắng nhẹ ca cao và thơm thoang thoảng hương vani tự nhiên',
      'Chuối giàu vitamin B6, vitamin C, kali, chất xơ prebiotic và tinh bột kháng tự nhiên',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM và thùng sỉ 20 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/assets/aistudio/image_ff07ead0.png',
    galleryImages: [
      '/assets/aistudio/image_ff07ead0.png',
      '/assets/aistudio/image_48ac3d97.png',
      '/assets/aistudio/image_d0195830.png',
    ],
    isFeatured: true,
    updatedAt: '2026-12-20T18:15:00.000Z',
  },
  {
    id: 'prod-xoai-socola',
    slug: 'xoai-say-deo-nhung-socola',
    name: 'Xoài sấy dẻo nhúng sô-cô-la',
    fruitCategory: 'Xoài',
    flavor: 'Nguyên bản',
    shortDescription:
      'Sự hòa quyện tinh tế giữa vị ngọt nhiệt đới và sô-cô-la đen cao cấp — xoài sấy dẻo mềm thơm nhúng một nửa trong sô-cô-la đen nguyên chất 32%.',
    fullDescription:
      'Xoài sấy dẻo nhúng sô-cô-la là sự hòa quyện tinh tế giữa vị ngọt nhiệt đới và nét sang trọng đầy lôi cuốn. Đội ngũ R&D của Lê Trung Thiên đã làm mới món xoài sấy dẻo kinh điển bằng cách nhúng một nửa trong lớp sô-cô-la đen mịn mượt — tạo nên sự tương phản hài hòa giữa vị trái cây tươi sáng và hương ca cao nồng nàn. Mỗi miếng mang đến sự cân bằng hoàn hảo giữa vị chua ngọt thanh của xoài và độ mượt ngọt dịu của sô-cô-la, nâng tầm món ăn vặt quen thuộc thành trải nghiệm tinh tế.',
    ingredients:
      'Xoài sấy dẻo (68%) (xoài, đường (đường kính trắng và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223)); Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).',
    highlights: [
      'Kết hợp hài hòa 68% xoài sấy dẻo chua ngọt thanh mát và 32% sô-cô-la đen nguyên chất',
      'Độ tương phản tinh tế giữa hương xoài nhiệt đới tươi sáng và vị ca cao đậm đà, hương vani tự nhiên',
      'Xoài giàu vitamin A, C, E, kali và chất xơ hòa tan lẫn không hòa tan tốt cho tiêu hóa và tim mạch',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM và thùng sỉ 20 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/assets/aistudio/image_fa13bcbb.png',
    galleryImages: [
      '/assets/aistudio/image_fa13bcbb.png',
      '/assets/aistudio/image_b8bbe99c.png',
    ],
    isFeatured: true,
    updatedAt: '2026-12-20T18:30:00.000Z',
  },
  {
    id: 'prod-xoai-cat-socola',
    slug: 'xoai-cat-say-deo-nhung-socola',
    name: 'Xoài cắt sấy dẻo nhúng sô-cô-la',
    fruitCategory: 'Xoài',
    flavor: 'Nguyên bản',
    shortDescription:
      'Sự hòa quyện tinh tế giữa vị ngọt nhiệt đới và sô-cô-la đen cao cấp — xoài sấy dẻo cắt miếng vừa ăn nhúng một nửa trong sô-cô-la đen nguyên chất 32%.',
    fullDescription:
      'Xoài cắt sấy dẻo nhúng sô-cô-la là sự hòa quyện tinh tế giữa vị ngọt nhiệt đới và nét sang trọng đầy lôi cuốn. Đội ngũ R&D của Lê Trung Thiên đã làm mới món xoài sấy dẻo kinh điển với phiên bản cắt miếng vừa ăn và nhúng một nửa trong lớp sô-cô-la đen mịn mượt — tạo nên sự tương phản hài hòa giữa vị trái cây tươi sáng và hương ca cao nồng nàn. Mỗi miếng mang đến sự cân bằng hoàn hảo giữa vị chua ngọt thanh của xoài và độ mượt ngọt dịu của sô-cô-la, tiện lợi để thưởng thức ở mọi nơi.',
    ingredients:
      'Xoài sấy dẻo (68%) (xoài, đường (đường kính trắng và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223)); Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).',
    highlights: [
      'Kết hợp hài hòa 68% xoài sấy dẻo cắt miếng vừa ăn và 32% sô-cô-la đen nguyên chất',
      'Độ tương phản tinh tế giữa hương xoài nhiệt đới tươi sáng và vị ca cao đậm đà, hương vani tự nhiên',
      'Xoài giàu vitamin A, C, E, kali và chất xơ hòa tan lẫn không hòa tan tốt cho tiêu hóa và tim mạch',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM và thùng sỉ 20 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/assets/aistudio/image_62565284.png',
    galleryImages: [
      '/assets/aistudio/image_62565284.png',
      '/assets/aistudio/image_63cce76d.png',
    ],
    isFeatured: true,
    updatedAt: '2026-12-20T18:40:00.000Z',
  },
  {
    id: 'prod-cam-socola',
    slug: 'cam-say-deo-nhung-socola',
    name: 'Cam sấy dẻo nhúng sô-cô-la',
    fruitCategory: 'Cam',
    flavor: 'Nguyên bản',
    shortDescription:
      'Hương vị cam tươi mát và thơm lừng đặc trưng — lát cam vàng sấy dẻo nhúng một nửa trong sô-cô-la đen nguyên chất 32% giữ trọn sắc màu và tinh dầu tự nhiên.',
    fullDescription:
      'Cam sấy dẻo nhúng sô-cô-la sở hữu hương thơm quyến rũ và vị chua thanh sảng khoái đầy khác biệt, biến những lát cam sấy dẻo đặc trưng thành món thưởng thức thượng hạng. Đội ngũ R&D của Lê Trung Thiên đã cân chỉnh tỉ mỉ sự hài hòa giữa vị cam tươi mát và chiều sâu đậm đà của sô-cô-la đen, chỉ nhúng một nửa lát cam nhằm lưu giữ sắc cam tự nhiên cùng hương thơm tinh dầu. Sự giao thoa giữa vị hơi đắng nhẹ của vỏ cam và sô-cô-la đen tạo nên bản hòa âm hương vị tinh tế như một miếng nắng ấm bọc trong ca cao.',
    ingredients:
      'Cam sấy dẻo (68%) (cam, đường (bao gồm đường kính trắng và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223)). Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).',
    highlights: [
      'Cân bằng tinh tế giữa 68% cam vàng sấy dẻo thơm lừng và 32% sô-cô-la đen nguyên chất',
      'Nhúng một nửa lát cam để giữ trọn màu sắc rực rỡ, hương tinh dầu vỏ cam và vị đắng nhẹ tinh tế',
      'Cam vàng giàu vitamin C, chất xơ, folate, kali và hơn 60 loại flavonoid tốt cho miễn dịch và tim mạch',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM và thùng sỉ 20 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/assets/aistudio/image_a54cacb0.png',
    galleryImages: [
      '/assets/aistudio/image_a54cacb0.png',
      '/assets/aistudio/image_df4c0d96.png',
    ],
    isFeatured: true,
    updatedAt: '2026-12-20T18:50:00.000Z',
  },
  {
    id: 'prod-cam-cat-socola',
    slug: 'cam-cat-say-deo-nhung-socola',
    name: 'Cam cắt sấy dẻo nhúng sô-cô-la',
    fruitCategory: 'Cam',
    flavor: 'Nguyên bản',
    shortDescription:
      'Hương vị cam tươi mát và thơm lừng đặc trưng — cam vàng sấy dẻo cắt miếng vừa ăn nhúng một nửa trong sô-cô-la đen nguyên chất 32% giữ trọn sắc màu và tinh dầu tự nhiên.',
    fullDescription:
      'Cam cắt sấy dẻo nhúng sô-cô-la sở hữu hương thơm quyến rũ và vị chua thanh sảng khoái đầy khác biệt, với phiên bản cắt miếng vừa ăn tiện lợi. Đội ngũ R&D của Lê Trung Thiên đã cân chỉnh tỉ mỉ sự hài hòa giữa vị cam tươi mát và chiều sâu đậm đà của sô-cô-la đen, chỉ nhúng một nửa miếng cam nhằm lưu giữ sắc cam tự nhiên cùng hương thơm tinh dầu. Sự giao thoa giữa vị hơi đắng nhẹ của vỏ cam và sô-cô-la đen tạo nên bản hòa âm hương vị tinh tế như một miếng nắng ấm bọc trong ca cao.',
    ingredients:
      'Cam sấy dẻo (68%) (cam, đường (bao gồm đường kính trắng và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223)). Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).',
    highlights: [
      'Cân bằng tinh tế giữa 68% cam vàng sấy dẻo cắt miếng vừa ăn và 32% sô-cô-la đen nguyên chất',
      'Nhúng một nửa miếng cam để giữ trọn màu sắc rực rỡ, hương tinh dầu vỏ cam và vị đắng nhẹ tinh tế',
      'Cam vàng giàu vitamin C, chất xơ, folate, kali và hơn 60 loại flavonoid tốt cho miễn dịch và tim mạch',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM và thùng sỉ 20 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/assets/aistudio/image_3cfd2827.png',
    galleryImages: [
      '/assets/aistudio/image_3cfd2827.png',
      '/assets/aistudio/image_f8268aaa.png',
    ],
    isFeatured: true,
    updatedAt: '2026-12-20T19:00:00.000Z',
  },
  {
    id: 'prod-thom-socola',
    slug: 'thom-say-deo-nhung-socola',
    name: 'Dứa sấy dẻo nhúng sô-cô-la',
    fruitCategory: 'Thơm (Dứa)',
    flavor: 'Nguyên bản',
    shortDescription:
      'Sự bứt phá tinh tế của dứa sấy dẻo truyền thống — lát dứa vàng ươm nhúng một nửa trong sô-cô-la đen nguyên chất 32%, tươi mát và đậm đà.',
    fullDescription:
      'Dứa sấy dẻo nhúng sô-cô-la là bước phát triển táo bạo từ món dứa sấy truyền thống, kết hợp nét tươi sáng nhiệt đới cùng chiều sâu đậm đà của sô-cô-la đen. Mỗi khoanh dứa vàng ươm được nhúng một nửa để vị chua thanh tự nhiên hòa quyện hài hòa với lớp sô-cô-la đắng dịu mịn mượt. Thành quả là món ăn vặt vừa thanh mát vừa sang trọng — mọng vị, tươi mới và cân bằng hoàn hảo, do đội ngũ R&D của Lê Trung Thiên phát triển.',
    ingredients:
      'Dứa sấy dẻo (68%) (dứa, đường (đường kính trắng và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223)); Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).',
    highlights: [
      'Cân bằng hài hòa 68% dứa sấy dẻo chua thanh nhiệt đới và 32% sô-cô-la đen nguyên chất',
      'Nhúng một nửa khoanh dứa vàng ươm tạo sự tương phản tươi sáng cùng lớp ca cao đắng dịu, hương vani tự nhiên',
      'Giàu vitamin C, mangan và enzyme bromelain hỗ trợ tiêu hóa, giảm viêm và phục hồi thể lực',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM và thùng sỉ 20 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/assets/aistudio/image_0ba347d9.png',
    galleryImages: [
      '/assets/aistudio/image_0ba347d9.png',
      '/assets/aistudio/image_17623e8e.png',
    ],
    isFeatured: true,
    updatedAt: '2026-12-20T19:20:00.000Z',
  },
  {
    id: 'prod-thom-cat-socola',
    slug: 'thom-cat-say-deo-nhung-socola',
    name: 'Dứa cắt sấy dẻo nhúng sô-cô-la',
    fruitCategory: 'Thơm (Dứa)',
    flavor: 'Nguyên bản',
    shortDescription:
      'Sự bứt phá tinh tế của dứa sấy dẻo truyền thống — dứa vàng cắt miếng vừa ăn nhúng một nửa trong sô-cô-la đen nguyên chất 32%, tiện lợi và đậm đà.',
    fullDescription:
      'Dứa cắt sấy dẻo nhúng sô-cô-la là bước phát triển táo bạo từ món dứa sấy truyền thống, kết hợp nét tươi sáng nhiệt đới cùng chiều sâu đậm đà của sô-cô-la đen trong phiên bản cắt miếng vừa ăn tiện lợi. Mỗi miếng dứa vàng ươm được nhúng một nửa để vị chua thanh tự nhiên hòa quyện hài hòa với lớp sô-cô-la đắng dịu mịn mượt. Thành quả là món ăn vặt vừa thanh mát vừa sang trọng — mọng vị, tươi mới và cân bằng hoàn hảo, do đội ngũ R&D của Lê Trung Thiên phát triển.',
    ingredients:
      'Dứa sấy dẻo (68%) (dứa, đường (đường kính trắng và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223)); Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).',
    highlights: [
      'Cân bằng hài hòa 68% dứa sấy dẻo cắt miếng vừa ăn và 32% sô-cô-la đen nguyên chất',
      'Nhúng một nửa miếng dứa vàng ươm tạo sự tương phản tươi sáng cùng lớp ca cao đắng dịu, hương vani tự nhiên',
      'Giàu vitamin C, mangan và enzyme bromelain hỗ trợ tiêu hóa, giảm viêm và phục hồi thể lực',
      'Hỗ trợ đóng gói bán lẻ OEM/ODM và thùng sỉ 20 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/assets/aistudio/image_c11ebb08.png',
    galleryImages: ['/assets/aistudio/image_c11ebb08.png'],
    isFeatured: true,
    updatedAt: '2026-12-20T19:40:00.000Z',
  },
  {
    id: 'prod-xoai-khong-duong',
    slug: 'xoai-say-deo-khong-duong',
    name: 'Xoài sấy dẻo không đường',
    fruitCategory: 'Xoài',
    flavor: 'Nguyên bản',
    shortDescription:
      'Thuần khiết 100% thịt quả xoài chín tự nhiên từ Đồng bằng Sông Cửu Long — không thêm đường tinh luyện, sấy bơm nhiệt ở nhiệt độ thấp giữ trọn màu vàng rực rỡ và hương thơm nhiệt đới.',
    fullDescription:
      'Xoài sấy dẻo không đường Lê Trung Thiên được chế biến từ nguồn xoài tươi tuyển chọn tại Đồng bằng Sông Cửu Long bằng công nghệ sấy bơm nhiệt nhiệt độ thấp tiên tiến. Không bổ sung đường tinh luyện, từng lát xoài giữ trọn vị ngọt chua thanh tự nhiên, sắc vàng ươm hấp dẫn, kết cấu dẻo mềm cùng hàm lượng vitamin A, C, E, kali và chất xơ dồi dào — lựa chọn lý tưởng cho lối sống lành mạnh và tiêu chuẩn nhãn sạch (clean-label).',
    ingredients:
      'Thịt quả xoài tươi (100%), chất chống oxy hóa (sodium metabisulfite – INS 223, tùy chọn). Không thêm đường tinh luyện.',
    highlights: [
      '100% vị ngọt thuần khiết từ xoài chín tự nhiên, hoàn toàn không thêm đường tinh luyện',
      'Công nghệ sấy bơm nhiệt nhiệt độ thấp giữ trọn màu vàng tự nhiên, hương thơm và vi chất',
      'Giàu chất xơ hòa tan & không hòa tan, vitamin A, C, E, chất chống oxy hóa và kali',
      'Đóng gói bán lẻ OEM/ODM hoặc thùng sỉ 20 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
    galleryImages: [
      '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
      '/src/assets/images/mango_slices_clean_1797300633774.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-21T00:20:00.000Z',
  },
  {
    id: 'prod-chuoi-khong-duong',
    slug: 'chuoi-say-deo-khong-duong',
    name: 'Chuối sấy dẻo không đường',
    fruitCategory: 'Khác',
    flavor: 'Nguyên bản',
    shortDescription:
      'Thuần khiết từ chuối chín tự nhiên — không thêm đường, sấy nhiệt độ thấp giữ trọn kết cấu dẻo mềm, vị ngọt dịu tự nhiên và nguồn kali dồi dào.',
    fullDescription:
      'Chuối sấy dẻo không đường Lê Trung Thiên được chế biến từ những trái chuối chín tự nhiên tuyển chọn tại Việt Nam bằng công nghệ sấy nhiệt độ thấp hiện đại. Không bổ sung đường tinh luyện hay chất tạo ngọt nhân tạo, sản phẩm cô đọng vị ngọt bùi thuần khiết, hương thơm đặc trưng và kết cấu dẻo mềm tự nhiên. Giàu kali, vitamin B6, vitamin C và chất xơ prebiotic, đây là lựa chọn ăn vặt lành mạnh và nguồn năng lượng bền bỉ mỗi ngày.',
    ingredients:
      'Chuối chín tươi (99,9%–100%), chất chống oxy hóa (sodium metabisulfite – INS 223, tùy chọn). Hoàn toàn không thêm đường.',
    highlights: [
      'Hoàn toàn không thêm đường tinh luyện — cô đọng vị ngọt tự nhiên từ chuối chín cây',
      'Kết cấu dẻo mềm, thơm bùi đặc trưng nhờ công nghệ sấy nhiệt độ thấp tiên tiến',
      'Giàu kali, vitamin B6, vitamin C và chất xơ prebiotic tốt cho tiêu hóa, tim mạch và thể lực',
      'Đóng gói bán lẻ OEM/ODM hoặc thùng sỉ 20 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Túi 250g',
    imageUrl: '/src/assets/images/banana_unsweetened_bowl_clean_1797845247963.jpg',
    galleryImages: [
      '/src/assets/images/banana_unsweetened_bowl_clean_1797845247963.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-21T01:28:00.000Z',
  },
  {
    id: 'prod-mango-bar',
    slug: 'mango-bar',
    name: 'Thanh xoài sấy dẻo (Mango Bar)',
    fruitCategory: 'Xoài',
    flavor: 'Nguyên bản',
    shortDescription:
      'Làm từ 95% xoài chín thật nghiền ép thành thanh dẻo mềm, tiện lợi mang theo — giữ trọn vị chua ngọt nhiệt đới tự nhiên và hương thơm đặc trưng.',
    fullDescription:
      'Thanh xoài sấy dẻo (Mango Bar) Lê Trung Thiên được chế biến từ 95% xoài chín mọng vùng nhiệt đới Việt Nam, xay nhuyễn và ép nhẹ thành từng thanh dẻo mềm vừa ăn. Sản phẩm mang trọn vị chua ngọt hài hòa, thơm dịu đặc trưng của xoài tươi trong định dạng thanh đóng gói riêng từng chiếc nhỏ gọn (15g hoặc 30g), tiện lợi thưởng thức mọi lúc mọi nơi. Giàu chất xơ hòa tan & không hòa tan, vitamin và chất chống oxy hóa tự nhiên, đây là món ăn vặt lành mạnh và nguồn năng lượng nhanh lý tưởng cho nhịp sống năng động.',
    ingredients:
      'Xoài (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Chế biến từ 95% xoài chín thật ép thanh dẻo mềm, thơm ngon tự nhiên',
      'Đóng gói riêng từng thanh tiện lợi (15g hoặc 30g) — dễ kiểm soát khẩu phần và mang theo',
      'Giàu chất xơ hòa tan & không hòa tan, vitamin A, C và chất chống oxy hóa tốt cho tiêu hóa và miễn dịch',
      'Đóng gói bán lẻ túi PET/OEM/ODM hoặc thùng sỉ 10 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Bán lẻ: Thanh 15g/30g đóng túi PET trong hoặc OEM/ODM nhãn hàng riêng · Thùng sỉ 10 kg (các thanh đóng gói riêng lẻ)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Thanh 30g',
    imageUrl: '/src/assets/images/mango_bar_tray_clean_1797845248881.jpg',
    galleryImages: [
      '/src/assets/images/mango_bar_tray_clean_1797845248881.jpg',
      '/src/assets/images/mango_bar_wrapped_clean_1797845248454.jpg',
      '/src/assets/images/mango_bar_nuts_wrapped_clean_1797845250516.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-21T01:28:00.000Z',
  },
  {
    id: 'prod-passion-fruit-bar',
    slug: 'passion-fruit-bar',
    name: 'Thanh chanh dây sấy dẻo (Passion Fruit Bar)',
    fruitCategory: 'Chanh dây',
    flavor: 'Nguyên bản',
    shortDescription:
      'Làm từ 93,3% chanh dây tươi nghiền mịn và ép thanh dẻo mềm — vị chua ngọt thanh mát, giàu vitamin C và chất xơ, tiện lợi mang theo.',
    fullDescription:
      'Thanh chanh dây sấy dẻo (Passion Fruit Bar) Lê Trung Thiên được chế biến từ 93,3% chanh dây tươi vùng cao nguyên Việt Nam, xay nhuyễn và ép nhẹ thành từng thanh dẻo mềm vừa ăn. Sản phẩm lưu giữ hương thơm nồng nàn, vị chua ngọt đặc trưng của trái chanh dây chín cùng màu nâu hồng tự nhiên trong định dạng thanh đóng gói riêng nhỏ gọn, dễ kiểm soát khẩu phần. Giàu chất xơ, vitamin C và chất chống oxy hóa tự nhiên, đây là món ăn vặt lành mạnh giúp hỗ trợ tiêu hóa, tăng đề kháng và chăm sóc làn da mỗi ngày.',
    ingredients:
      'Chanh dây (93,3%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Chế biến từ 93,3% chanh dây tươi xay mịn và ép thanh dẻo mềm, thơm nồng tự nhiên',
      'Định dạng thanh đóng gói riêng nhỏ gọn (15g hoặc 30g) — tiện lợi mang theo và kiểm soát khẩu phần',
      'Giàu chất xơ, vitamin C và chất chống oxy hóa hỗ trợ tiêu hóa, tăng miễn dịch và bảo vệ mắt, da, gan',
      'Đóng gói bán lẻ túi PET/OEM/ODM hoặc thùng sỉ 10 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Bán lẻ: Thanh 15g/30g đóng túi PET trong hoặc OEM/ODM nhãn hàng riêng · Thùng sỉ 10 kg (các thanh đóng gói riêng lẻ)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Thanh 30g',
    imageUrl: '/src/assets/images/passion_fruit_bar_tray_clean_1797919478718.jpg',
    galleryImages: [
      '/src/assets/images/passion_fruit_bar_tray_clean_1797919478718.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-21T22:05:00.000Z',
  },
  {
    id: 'prod-guava-bar',
    slug: 'guava-bar',
    name: 'Thanh ổi sấy dẻo (Guava Bar)',
    fruitCategory: 'Ổi',
    flavor: 'Nguyên bản',
    shortDescription:
      'Làm từ 95% ổi tươi nghiền mịn ép thành thanh dẻo mềm thơm ngọt dịu — giàu vitamin C, chất chống oxy hóa và chất xơ, tiện lợi mang theo.',
    fullDescription:
      'Thanh ổi sấy dẻo (Guava Bar) Lê Trung Thiên được chế biến từ 95% ổi tươi tuyển chọn tại Việt Nam, xay nhuyễn và ép nhẹ thành từng thanh dẻo mềm vừa ăn. Sản phẩm lưu giữ hương thơm dịu đặc trưng, vị ngọt thanh tự nhiên và hàm lượng dinh dưỡng dồi dào của trái ổi trong định dạng thanh đóng gói riêng nhỏ gọn (15g hoặc 30g). Đặc biệt giàu vitamin C, polyphenol, carotenoid và chất xơ, đây là món ăn vặt lành mạnh giúp tăng cường miễn dịch, hỗ trợ làn da và cân bằng chuyển hóa mỗi ngày.',
    ingredients:
      'Ổi (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Chế biến từ 95% ổi tươi nghiền ép thành thanh dẻo mềm, thơm ngon tự nhiên',
      'Đóng gói riêng từng thanh tiện lợi (15g hoặc 30g) — dễ kiểm soát khẩu phần và mang theo',
      'Giàu vitamin C, polyphenol, carotenoid và chất xơ hỗ trợ miễn dịch, làn da và sức khỏe chuyển hóa',
      'Đóng gói bán lẻ túi PET/OEM/ODM hoặc thùng sỉ 10 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Bán lẻ: Thanh 15g/30g đóng túi PET trong hoặc OEM/ODM nhãn hàng riêng · Thùng sỉ 10 kg (các thanh đóng gói riêng lẻ)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Thanh 30g',
    imageUrl: '/assets/aistudio/image_62da50d9.png',
    galleryImages: ['/assets/aistudio/image_62da50d9.png'],
    isFeatured: true,
    updatedAt: '2026-12-21T22:14:00.000Z',
  },
  {
    id: 'prod-red-dragon-fruit-bar',
    slug: 'red-dragon-fruit-bar',
    name: 'Thanh thanh long đỏ sấy dẻo (Red Dragon Fruit Bar)',
    fruitCategory: 'Thanh long',
    flavor: 'Nguyên bản',
    shortDescription:
      'Làm từ 99,9% thịt thanh long đỏ tự nhiên nghiền ép giữ nguyên hạt giòn nhẹ — giàu betalain, omega-3/9, chất xơ và prebiotic, tiện lợi mang theo.',
    fullDescription:
      'Thanh thanh long đỏ sấy dẻo (Red Dragon Fruit Bar) Lê Trung Thiên được chế biến từ 99,9% thịt quả thanh long đỏ tươi tuyển chọn tại Việt Nam, nghiền mịn và ép nhẹ giữ nguyên những hạt nhỏ li ti cùng hương thơm tự nhiên. Sản phẩm nổi bật với sắc tím đỏ tự nhiên bắt mắt, kết cấu dẻo mềm xen lẫn độ giòn nhẹ từ hạt và vị ngọt thanh dịu nhẹ trong định dạng thanh đóng gói riêng (15g hoặc 30g). Giàu betalain, axit béo omega-3 & omega-9 từ hạt, chất xơ và prebiotic, đây là món ăn vặt lành mạnh hỗ trợ tim mạch, cân bằng tiêu hóa và cung cấp năng lượng tự nhiên mỗi ngày.',
    ingredients:
      'Thịt thanh long đỏ (99,9%), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      '99,9% thịt thanh long đỏ thật — giữ nguyên màu sắc rực rỡ, hương thơm dịu và hạt giòn nhẹ tự nhiên',
      'Hỗ trợ tim mạch nhờ betalain, omega-3 & omega-9, chất béo không bão hòa đơn và flavonoid',
      'Cân bằng tiêu hóa với hàm lượng chất xơ dồi dào và prebiotic nuôi dưỡng hệ vi sinh đường ruột',
      'Đóng gói riêng thanh 15g/30g (OEM/ODM) hoặc thùng sỉ 10 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Bán lẻ: Thanh 15g/30g đóng túi PET trong hoặc OEM/ODM nhãn hàng riêng · Thùng sỉ 10 kg (các thanh đóng gói riêng lẻ)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Thanh 30g',
    imageUrl:
      '/src/assets/images/red_dragon_bar_tray_clean_1797920680895.jpg',
    galleryImages: [
      '/src/assets/images/red_dragon_bar_tray_clean_1797920680895.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-21T22:25:00.000Z',
  },
  {
    id: 'prod-papaya-bar',
    slug: 'papaya-bar',
    name: 'Thanh đu đủ sấy dẻo (Papaya Bar)',
    fruitCategory: 'Đu đủ',
    flavor: 'Nguyên bản',
    shortDescription:
      'Làm từ 95% đu đủ chín nghiền ép thành thanh dẻo mềm ngọt dịu — giàu vitamin A, C, lycopene, kali và enzyme papain, tiện lợi mang theo.',
    fullDescription:
      'Thanh đu đủ sấy dẻo (Papaya Bar) Lê Trung Thiên được chế biến từ 95% đu đủ chín tuyển chọn tại Việt Nam, nghiền mịn và ép nhẹ thành từng thanh dẻo mềm màu cam đỏ bắt mắt. Sản phẩm lưu giữ vị ngọt dịu nhẹ, thanh mát đặc trưng của đu đủ chín cùng nguồn dưỡng chất dồi dào như beta-carotene (vitamin A), vitamin C, lycopene, kali và enzyme papain trong định dạng thanh đóng gói riêng (15g hoặc 30g) tiện lợi hỗ trợ thị lực, tăng đề kháng và giảm viêm tự nhiên.',
    ingredients:
      'Đu đủ (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Chế biến từ 95% đu đủ chín tự nhiên — màu cam đỏ tươi tắn, vị ngọt dịu nhẹ và kết cấu dẻo mềm',
      'Hỗ trợ thị lực khỏe mạnh nhờ beta-carotene (vitamin A) bảo vệ mắt khỏi oxy hóa',
      'Tăng cường miễn dịch & giảm viêm nhờ vitamin C, lycopene và enzyme papain tự nhiên',
      'Đóng gói riêng thanh 15g/30g (OEM/ODM) hoặc thùng sỉ 10 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Bán lẻ: Thanh 15g/30g đóng túi PET trong hoặc OEM/ODM nhãn hàng riêng · Thùng sỉ 10 kg (các thanh đóng gói riêng lẻ)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Thanh 30g',
    imageUrl: '/src/assets/images/papaya_bar_tray_clean_1797921632405.jpg',
    galleryImages: [
      '/src/assets/images/papaya_bar_tray_clean_1797921632405.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-21T22:42:00.000Z',
  },
  {
    id: 'prod-jackfruit-bar',
    slug: 'jackfruit-bar',
    name: 'Thanh mít sấy dẻo (Jackfruit Bar)',
    fruitCategory: 'Mít',
    flavor: 'Nguyên bản',
    shortDescription:
      'Làm từ 95% mít chín nghiền ép thành thanh dẻo mềm vàng óng thơm lừng — giàu kali, chất xơ, vitamin C, flavonoid và lignan, tiện lợi mang theo.',
    fullDescription:
      'Thanh mít sấy dẻo (Jackfruit Bar) Lê Trung Thiên được chế biến từ 95% mít chín tuyển chọn tại Việt Nam, nghiền mịn và ép nhẹ giữ nguyên những sợi mít vàng óng cùng hương thơm nồng nàn đặc trưng. Không sử dụng chất tẩy màu, sản phẩm mang vị ngọt đậm đà tự nhiên, kết cấu dẻo mềm vừa ăn trong định dạng thanh đóng gói riêng (15g hoặc 30g). Giàu kali, chất xơ, vitamin C, flavonoid và lignan, đây là món ăn vặt tiện lợi hỗ trợ tim mạch, tiêu hóa và tiếp thêm năng lượng lành mạnh mỗi ngày.',
    ingredients:
      'Mít (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330).',
    highlights: [
      'Chế biến từ 95% mít chín thật — sắc vàng óng tự nhiên, hương thơm đặc trưng và vị ngọt hài hòa',
      'Hỗ trợ tim mạch nhờ kali, chất xơ và chất chống oxy hóa giúp cân bằng huyết áp',
      'Tốt cho tiêu hóa & giảm viêm nhờ chất xơ dồi dào, vitamin C, flavonoid và lignan',
      'Đóng gói riêng thanh 15g/30g (OEM/ODM) hoặc thùng sỉ 10 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Bán lẻ: Thanh 15g/30g đóng túi PET trong hoặc OEM/ODM nhãn hàng riêng · Thùng sỉ 10 kg (các thanh đóng gói riêng lẻ)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Thanh 30g',
    imageUrl: '/assets/aistudio/image_da24e276.png',
    galleryImages: ['/assets/aistudio/image_da24e276.png'],
    isFeatured: true,
    updatedAt: '2026-12-21T22:59:00.000Z',
  },
  {
    id: 'prod-pineapple-bar',
    slug: 'pineapple-bar',
    name: 'Thanh dứa sấy dẻo (Pineapple Bar)',
    fruitCategory: 'Thơm (Dứa)',
    flavor: 'Nguyên bản',
    shortDescription:
      'Làm từ 95% dứa chín nghiền ép thành thanh dẻo mềm vàng hổ phách chua ngọt hài hòa — giàu bromelain, vitamin C và mangan, tiện lợi mang theo.',
    fullDescription:
      'Thanh dứa sấy dẻo (Pineapple Bar) Lê Trung Thiên được chế biến từ 95% dứa (thơm) chín tuyển chọn tại Việt Nam, nghiền mịn và ép nhẹ thành từng thanh dẻo mềm màu vàng hổ phách bắt mắt, lưu giữ trọn vẹn những thớ dứa thơm lừng và vị chua ngọt hài hòa tự nhiên. Giàu tự nhiên vitamin C, mangan và enzyme bromelain đặc trưng của quả dứa, sản phẩm đóng gói riêng từng thanh nhỏ gọn (15g hoặc 30g) hỗ trợ tiêu hóa, phục hồi mô, giảm viêm và tiếp thêm năng lượng lành mạnh mỗi ngày.',
    ingredients:
      'Dứa (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid – INS 330), chất chống oxy hóa (sodium metabisulfite – INS 223).',
    highlights: [
      'Chế biến từ 95% dứa chín thật — sắc vàng hổ phách tự nhiên, hương thơm đặc trưng và vị chua ngọt cân bằng',
      'Giàu enzyme bromelain, vitamin C và mangan hỗ trợ phục hồi cơ bắp, tái tạo da và mô',
      'Hỗ trợ tiêu hóa đạm, hấp thu dưỡng chất và giảm viêm, giảm cứng khớp tự nhiên',
      'Đóng gói riêng thanh 15g/30g (OEM/ODM) hoặc thùng sỉ 10 kg đạt chuẩn BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Bán lẻ: Thanh 15g/30g đóng túi PET trong hoặc OEM/ODM nhãn hàng riêng · Thùng sỉ 10 kg (các thanh đóng gói riêng lẻ)',
    storageInfo:
      '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    origin: 'Việt Nam',
    priceVnd: null,
    priceUnit: 'Thanh 30g',
    imageUrl:
      '/src/assets/images/pineapple_bar_tray_clean_1797923118706.jpg',
    galleryImages: [
      '/src/assets/images/pineapple_bar_tray_clean_1797923118706.jpg',
    ],
    isFeatured: true,
    updatedAt: '2026-12-21T23:06:00.000Z',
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
    imageUrl: '/src/assets/images/red_dragon_bowl_clean_1797576572164.jpg',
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
    imageUrl: '/src/assets/images/pomelo_peel_bowl_clean_1797576568908.jpg',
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
    imageUrl: '/src/assets/images/passion_fruit_bowl_clean_1797301847274.jpg',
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
    imageUrl: '/src/assets/images/soursop_bowl_clean_1797576570963.jpg',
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

export const SEED_NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'exhibition-asia-trade',
    category: 'events',
    date: '18/05/2025',
    readTimeMinutes: 4,
    imageUrl: '/src/assets/images/news_trade_exhibition_1796783275008.jpg',
    viAlt: 'Gian hàng triển lãm giới thiệu trái cây sấy dẻo Việt Nam',
    enAlt:
      'International food trade exhibition booth presenting Vietnamese dried fruits',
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
      'At leading annual trade exhibitions including THAIFEX – Anuga Asia and VIPREMIUM, the Le Trung Thien Ltd., Co. team showcased our tropical soft-dried fruit portfolio and private-label OEM manufacturing solutions.',
      'Importers from Europe, Japan, South Korea, and ASEAN expressed strong interest in clean-label, low-sugar formulations that retain natural chewiness and traceable sourcing from key Vietnamese growing regions.',
      'Direct buyer sessions at the booth helped expand wholesale partnerships and initiate custom R&D collaborations tailored to regional taste preferences.',
    ],
    isPublished: true,
    updatedBy: 'Hệ thống',
    updatedAt: '2025-05-18T08:00:00.000Z',
  },
  {
    id: 'heat-pump-drying-science',
    category: 'science',
    date: '09/04/2025',
    readTimeMinutes: 5,
    imageUrl: '/src/assets/images/news_food_science_lab_1796783279166.jpg',
    viAlt: 'Kiểm tra độ ẩm và chất lượng lát xoài sấy dẻo trong phòng thí nghiệm',
    enAlt:
      'Food scientist checking dried mango moisture and quality in the lab',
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
    isPublished: true,
    updatedBy: 'Hệ thống',
    updatedAt: '2025-04-09T08:00:00.000Z',
  },
  {
    id: 'clean-label-export-trends',
    category: 'market',
    date: '26/03/2025',
    readTimeMinutes: 4,
    imageUrl: '/src/assets/images/news_export_assortment_1796783291690.jpg',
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
    isPublished: true,
    updatedBy: 'Hệ thống',
    updatedAt: '2025-03-26T08:00:00.000Z',
  },
  {
    id: 'sustainable-byproduct-rd',
    category: 'science',
    date: '12/02/2025',
    readTimeMinutes: 4,
    imageUrl: '/assets/aistudio/image_f963ae3f.png',
    viAlt: 'Khay sấy inox chứa lát xoài vàng trong xưởng chế biến Lê Trung Thiên',
    enAlt:
      'Stainless-steel drying racks loaded with golden mango slices in the factory',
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
    isPublished: true,
    updatedBy: 'Hệ thống',
    updatedAt: '2025-02-12T08:00:00.000Z',
  },
];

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
