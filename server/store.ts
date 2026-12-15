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
    id: 'prod-xoai-muoi-ot',
    slug: 'xoai-say-deo-muoi-ot',
    name: 'Xoài sấy dẻo muối ớt Tây Ninh',
    fruitCategory: 'Xoài',
    flavor: 'Muối ớt',
    shortDescription:
      'Vị ngọt thanh của xoài chín hòa quyện cùng lớp muối ớt cay nhẹ kích thích vị giác, lát xoài dẻo mềm đậm đà.',
    fullDescription:
      'Kết hợp từ nguồn xoài tươi cắt lát dày và muối ớt rang thơm nồng, Xoài sấy dẻo muối ớt Lê Trung Thiên mang đến trải nghiệm ẩm thực nhiệt đới bùng nổ: vị ngọt hậu của xoài chín cân bằng tinh tế với độ mặn cay vừa phải.',
    ingredients: '94% Xoài tươi, đường mía, muối ớt rang tự nhiên.',
    highlights: [
      'Gia vị phủ đều từng lát xoài, không quá gắt hay quá mặn',
      'Lát xoài cắt đều, giữ độ ẩm dẻo tiêu chuẩn 14–16%',
      'Sản phẩm bán chạy cho kênh bán lẻ hiện đại và cửa hàng tiện lợi',
    ],
    packagingSpecs: 'Túi zip 100g, 250g, 500g · Đóng thùng 20 túi hoặc xá 5kg',
    storageInfo: 'Đậy kín miệng túi zip sau khi dùng, để nơi khô mát dưới 25°C. Hạn sử dụng 09 tháng.',
    origin: 'Đồng bằng Sông Cửu Long, Việt Nam',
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
    ingredients: '98% Thanh long ruột đỏ tươi, 2% đường mía tinh khiết.',
    highlights: [
      '100% màu sắc tự nhiên từ sắc tố betacyanin của thanh long ruột đỏ',
      'Ít đường, vị ngọt thanh tự nhiên, không gắt cổ',
      'Hạt thanh long giòn nhẹ tạo kết cấu thú vị khi thưởng thức',
    ],
    packagingSpecs: 'Túi zip 150g, 250g, 500g · Đóng kiện sỉ B2B 5kg',
    storageInfo: 'Tránh nơi ẩm ướt và ánh nắng chiếu trực tiếp. Hạn sử dụng 08 tháng.',
    origin: 'Hàm Thuận Nam (Bình Thuận) & Châu Thành (Long An)',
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
    name: 'Chanh dây sấy dẻo tự nhiên',
    fruitCategory: 'Chanh dây',
    flavor: 'Ít đường',
    shortDescription:
      'Hương chanh dây Tây Nguyên đậm đà, vị chua thanh quyện ngọt dịu, dẻo mềm kích thích vị giác.',
    fullDescription:
      'Sử dụng nguồn chanh dây tím trồng tại cao nguyên Lâm Đồng và Gia Lai, sản phẩm giữ được hương thơm nồng nàn đặc trưng cùng vỏ quả xử lý mềm dẻo tinh tế, mang lại hậu vị thanh tao rất được ưa chuộng.',
    ingredients: '88% Vỏ và dịch chanh dây tươi, 12% đường mía ít ngọt.',
    highlights: [
      'Hương thơm chanh dây cao nguyên đậm nét ngay khi mở túi',
      'Vị chua ngọt cân đối, giải ngấy hiệu quả',
      'Không chất tạo mùi tổng hợp',
    ],
    packagingSpecs: 'Hộp / Túi zip 200g, 500g · Thùng sỉ 5kg',
    storageInfo: 'Bảo quản khô ráo, tránh nhiệt độ cao trên 30°C. Hạn sử dụng 08 tháng.',
    origin: 'Lâm Đồng & Gia Lai, Việt Nam',
    priceVnd: 132000,
    priceUnit: 'Túi 250g',
    imageUrl: 'botanical:chanh-day',
    isFeatured: false,
    updatedAt: '2026-11-20T09:00:00.000Z',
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
    ingredients: '85% Vỏ bưởi da xanh tươi, đường phèn / đường mía tinh luyện.',
    highlights: [
      'Giữ hương tinh dầu bưởi tự nhiên dễ chịu, giúp ấm cổ họng',
      'Không bị đắng gắt, sợi vỏ dẻo dai vừa miệng',
      'Ít calo, phù hợp dùng kèm trà nóng mỗi ngày',
    ],
    packagingSpecs: 'Hũ PET 200g, Túi zip 250g, 500g · Thùng sỉ 5kg',
    storageInfo: 'Đậy nắp kín sau khi sử dụng, bảo quản nơi mát. Hạn sử dụng 09 tháng.',
    origin: 'Châu Thành, Bến Tre, Việt Nam',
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
    ingredients: '90% Thịt mãng cầu xiêm tươi bỏ hạt, 10% đường mía.',
    highlights: [
      'Thớ thịt dẻo mịn, đã tách bỏ phần lớn hạt tiện lợi',
      'Vị chua ngọt hài hòa tự nhiên, giàu vitamin C',
      'Dòng sản phẩm đặc sản được thị trường xuất khẩu đánh giá cao',
    ],
    packagingSpecs: 'Túi zip 200g, 500g · Đóng gói xuất khẩu theo yêu cầu',
    storageInfo: 'Bảo quản nơi khô thoáng hoặc ngăn mát tủ lạnh. Hạn sử dụng 08 tháng.',
    origin: 'Tiền Giang & Sóc Trăng, Việt Nam',
    priceVnd: 155000,
    priceUnit: 'Túi 250g',
    imageUrl: 'botanical:mang-cau',
    isFeatured: false,
    updatedAt: '2026-11-20T09:00:00.000Z',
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
    ingredients: 'Xoài, Thanh long đỏ, Mít, Thơm, Vỏ bưởi sấy dẻo, mật ong hoa rừng nhẹ.',
    highlights: [
      'Đa dạng sắc màu và hương vị từ 5 loại quả đặc sản',
      'Bao bì trang nhã, sẵn sàng làm quà biếu lễ Tết và hội nghị',
      'Hỗ trợ thiết kế nhãn riêng (OEM/ODM) cho doanh nghiệp',
    ],
    packagingSpecs: 'Hộp quà 500g (5 gói x 100g) · Túi mix 300g',
    storageInfo: 'Nơi khô ráo, thoáng mát. Hạn sử dụng 08 tháng.',
    origin: 'Việt Nam (Sản xuất tại Nhà máy Lê Trung Thiên)',
    priceVnd: null,
    priceUnit: 'Hộp quà 500g (Báo giá theo số lượng)',
    imageUrl: '/src/assets/images/hero_le_trung_thien_1796193456495.jpg',
    isFeatured: false,
    updatedAt: '2026-11-20T09:00:00.000Z',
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
