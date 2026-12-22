import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  CompanyInfo,
  ContactInquiry,
  Product,
  ProductCostSheet,
  Supplier,
  UserRole,
} from '../src/types.ts';

export interface ServerUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

export interface StoredUser extends ServerUser {
  passwordHash: string;
}

export interface StoreSchema {
  products: Product[];
  suppliers: Supplier[];
  inquiries: ContactInquiry[];
  company: CompanyInfo;
  users: StoredUser[];
  costSheets: ProductCostSheet[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'ltt_store.json');

const SEED_PRODUCTS: Product[] = [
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

const SEED_SUPPLIERS: Supplier[] = [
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
    updatedAt: '2026-12-15T08:20:00.000Z',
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

const SEED_COMPANY: CompanyInfo = {
  companyName: 'CÔNG TY TNHH LÊ TRUNG THIÊN',
  slogan: 'Tinh hoa trái cây Việt – Giữ trọn vị ngon tự nhiên',
  address: '450 Nguyễn Xiển, Phường Long Bình, TPHCM',
  phone: '0878.074.717 (Trung Hiếu)',
  email: 'sunemtrunghieu@gmail.com',
  zalo: '0878.074.717',
  facebook: 'Đang cập nhật',
  businessHours: 'Thứ 2 – Thứ 7: 08:00 – 17:30',
};

const SEED_COST_SHEETS: ProductCostSheet[] = [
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
    notes: 'Bảng tính mẫu cho 1 túi thành phẩm 250g. Bạn có thể sửa trực tiếp mọi thông số hoặc tạo bảng tính mới.',
    updatedBy: 'Hệ thống',
    updatedAt: '2026-11-22T09:00:00.000Z',
  },
];

let writeLock: Promise<void> = Promise.resolve();

function ensureStoreFile(): StoreSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: StoreSchema = {
      products: SEED_PRODUCTS,
      suppliers: SEED_SUPPLIERS,
      inquiries: [],
      company: SEED_COMPANY,
      users: [],
      costSheets: SEED_COST_SHEETS,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  const parsed = JSON.parse(raw) as Partial<StoreSchema>;
  return {
    products: Array.isArray(parsed.products) ? parsed.products : SEED_PRODUCTS,
    suppliers: Array.isArray(parsed.suppliers) ? parsed.suppliers : SEED_SUPPLIERS,
    inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
    company: parsed.company || SEED_COMPANY,
    users: Array.isArray(parsed.users) ? parsed.users : [],
    costSheets: Array.isArray(parsed.costSheets)
      ? parsed.costSheets
      : SEED_COST_SHEETS,
  };
}

export function readStore(): StoreSchema {
  return ensureStoreFile();
}

export async function updateStore<T>(
  mutator: (draft: StoreSchema) => T | Promise<T>,
): Promise<T> {
  let result!: T;
  const next = writeLock.then(async () => {
    const current = ensureStoreFile();
    result = await mutator(current);
    const tmpFile = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(current, null, 2), 'utf-8');
    fs.renameSync(tmpFile, DB_FILE);
  });
  writeLock = next.catch(() => {});
  await next;
  return result;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function toPublicUser(user: StoredUser): ServerUser {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function sanitizeImageUrl(input: unknown, fallback: string): string {
  if (typeof input !== 'string') return fallback;
  const trimmed = input.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('botanical:')) {
    return trimmed;
  }
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 2_500_000 ? trimmed : fallback;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function isValidRole(val: unknown): val is UserRole {
  return val === 'admin' || val === 'staff';
}
