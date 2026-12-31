import {ArrowLeft, Check, Package} from 'lucide-react';
import {useEffect, useState} from 'react';
import {SEED_PRODUCTS_BY_ID} from '../data/seedData';
import {
  getLocalizedProduct,
  translateCategory,
  translateFlavor,
  useLanguage,
} from '../i18n';
import type {Product} from '../types';
import {
  classifyProductLine,
  getProductLineLabel,
  type ProductLineId,
} from '../utils/productGroups';
import {ProductVisual} from './ProductVisual';
import {WatermarkedImage} from './WatermarkedImage';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onSelectLine?: (lineId: ProductLineId) => void;
  onSelectProduct: (product: Product) => void;
}

const MANGO_GALLERY_META = [
  {
    src: '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
    enAlt: 'Soft-dried mango slices served in a wooden bowl',
    viAlt: 'Xoài sấy dẻo trưng bày trong tô gỗ',
  },
  {
    src: '/src/assets/images/mango_slices_clean_1797300633774.jpg',
    enAlt: 'Golden low-sugar soft-dried mango slices',
    viAlt: 'Các lát xoài sấy dẻo vàng tự nhiên',
  },
  {
    src: '/src/assets/images/mango_factory_clean_1797300634399.jpg',
    enAlt: 'Quality sorting of soft-dried mango slices on stainless steel table',
    viAlt: 'Nhân viên kiểm tra và phân loại xoài sấy dẻo tại xưởng',
  },
  {
    src: '/src/assets/images/mango_orchard_clean_1797300633638.jpg',
    enAlt: 'Fresh mango orchard in the Mekong Delta raw material area',
    viAlt: 'Vườn xoài vùng nguyên liệu Đồng bằng Sông Cửu Long',
  },
  {
    src: '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
    enAlt: 'Soft-dried mango slices plated beside fresh mango and leaves',
    viAlt: 'Các lát xoài sấy dẻo vàng tự nhiên bày đĩa cùng lá xoài',
  },
  {
    src: '/src/assets/images/mango_bulk_pack_clean_1797300636887.jpg',
    enAlt: 'Soft-dried mango cuts in bulk vacuum pack',
    viAlt: 'Xoài sấy dẻo đóng gói hút chân không quy cách sỉ',
  },
];

const PINEAPPLE_GALLERY_META = [
  {
    src: '/src/assets/images/pineapple_bowl_clean_1797320779513.jpg',
    enAlt: 'Soft-dried less sugar pineapple slices served in a wooden bowl',
    viAlt: 'Thơm sấy dẻo ít đường trưng bày trong tô gỗ',
  },
  {
    src: '/src/assets/images/pineapple_rings_clean_1797320779028.jpg',
    enAlt: 'Close-up of golden soft-dried less sugar pineapple slices',
    viAlt: 'Cận cảnh các lát thơm sấy dẻo ít đường vàng tự nhiên',
  },
  {
    src: '/src/assets/images/pineapple_bulk_clean_1797320779565.jpg',
    enAlt: 'Bulk soft-dried pineapple slices during sorting and processing',
    viAlt: 'Thơm sấy dẻo ít đường số lượng lớn trên bàn chế biến',
  },
  {
    src: '/src/assets/images/pineapple_carton_clean_1797320783306.jpg',
    enAlt: 'Bulk export cartons packed with sealed PE bags of soft-dried pineapple',
    viAlt: 'Thùng carton đóng gói túi PE thơm sấy dẻo ít đường xuất khẩu',
  },
  {
    src: '/src/assets/images/pineapple_racks_clean_1797320781759.jpg',
    enAlt: 'Stainless steel multi-tier drying racks in the low-temperature drying room',
    viAlt: 'Hệ thống giàn khay sấy inox nhiều tầng trong phòng sấy nhiệt độ thấp',
  },
];

const PASSION_GALLERY_META = [
  {
    src: '/src/assets/images/passion_fruit_bowl_clean_1797301847274.jpg',
    enAlt: 'Soft-dried passion fruit slices served in a wooden bowl',
    viAlt: 'Chanh dây sấy dẻo dạng lát trưng bày trong tô gỗ',
  },
  {
    src: '/src/assets/images/passion_fruit_red_clean_1797301848368.jpg',
    enAlt: 'Ruby-amber soft-dried passion fruit slices with natural seeds',
    viAlt: 'Lát chanh dây sấy dẻo sắc hổ phách đỏ tự nhiên',
  },
  {
    src: '/src/assets/images/passion_fruit_yellow_clean_1797301854620.jpg',
    enAlt: 'Golden-yellow soft-dried passion fruit slices with crisp seeds',
    viAlt: 'Lát chanh dây sấy dẻo vàng óng cùng hạt tự nhiên',
  },
];

const PAPAYA_GALLERY_META = [
  {
    src: '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
    enAlt: 'Soft-dried papaya strips served in a wooden bowl',
    viAlt: 'Đu đủ sấy dẻo trưng bày trong tô gỗ',
  },
  {
    src: '/src/assets/images/papaya_pile_clean_1797312265901.jpg',
    enAlt: 'Close-up of vibrant red-orange soft-dried papaya strips',
    viAlt: 'Cận cảnh các lát đu đủ sấy dẻo đỏ cam tự nhiên',
  },
  {
    src: '/src/assets/images/papaya_tray_clean_1797312263882.jpg',
    enAlt: 'Soft-dried papaya strips arranged on stainless steel perforated drying tray',
    viAlt: 'Đu đủ sấy dẻo trên khay sấy inox đục lỗ tại xưởng',
  },
];

const JACKFRUIT_GALLERY_META = [
  {
    src: '/src/assets/images/jackfruit_bowl_clean_1797312731063.jpg',
    enAlt: 'Golden soft-dried jackfruit slices served in a wooden bowl',
    viAlt: 'Mít sấy dẻo vàng ươm trưng bày trong tô gỗ',
  },
  {
    src: '/src/assets/images/jackfruit_racks_yellow_clean_1797312729152.jpg',
    enAlt: 'Soft-dried yellow jackfruit slices arranged on multi-tier stainless steel drying racks',
    viAlt: 'Các lát mít sấy dẻo vàng tươi trên giàn khay sấy inox nhiều tầng',
  },
  {
    src: '/src/assets/images/jackfruit_racks_amber_clean_1797312729467.jpg',
    enAlt: 'Soft-dried amber jackfruit pieces dehydrating on mesh racks in the factory',
    viAlt: 'Mít sấy dẻo trên khay lưới inox trong khu vực sấy nhiệt độ thấp',
  },
];

const RED_DRAGON_GALLERY_META = [
  {
    src: '/src/assets/images/red_dragon_bowl_clean_1797576572164.jpg',
    enAlt: 'All-natural no-added-sugar soft dried red dragon fruit slices in a wooden bowl',
    viAlt: 'Thanh long ruột đỏ sấy dẻo không đường trưng bày trong tô gỗ',
  },
  {
    src: '/src/assets/images/red_dragon_slices_clean_1797576572540.jpg',
    enAlt: 'Vibrant magenta soft dried red dragon fruit slices with natural black seeds',
    viAlt: 'Cận cảnh các lát thanh long ruột đỏ sấy dẻo không đường sắc đỏ tím tự nhiên',
  },
  {
    src: '/src/assets/images/red_dragon_packs_clean_1797576573196.jpg',
    enAlt: 'Sample packs of soft dried red dragon fruit slices sealed in clear bags',
    viAlt: 'Thanh long ruột đỏ sấy dẻo đóng gói mẫu thử trong túi trong suốt',
  },
];

const COCONUT_CHIPS_GALLERY_META = [
  {
    src: '/src/assets/images/coconut_chips_bowl_clean_1797577258503.jpg',
    enAlt: '100% oil-free baked crispy coconut chips served in a wooden bowl',
    viAlt: 'Dừa sấy giòn 100% không chiên dầu trưng bày trong tô gỗ',
  },
  {
    src: '/src/assets/images/coconut_chips_slices_clean_1797577259905.jpg',
    enAlt: 'Light, crisp golden-white baked coconut chips close-up',
    viAlt: 'Cận cảnh các lát dừa sấy giòn không chiên dầu giòn rụm tự nhiên',
  },
];

const WHITE_GUAVA_GALLERY_META = [
  {
    src: '/src/assets/images/white_guava_bowl_clean_1797578621000.jpg',
    enAlt: 'Soft-dried white guava slices served in a wooden bowl',
    viAlt: 'Ổi trắng sấy dẻo trưng bày trong tô gỗ',
  },
  {
    src: '/src/assets/images/white_guava_orchard_clean_1797578620335.jpg',
    enAlt: 'Vietnamese white guava orchard raw material growing region',
    viAlt: 'Vườn ổi trắng vùng nguyên liệu Việt Nam',
  },
];

const CHOCO_BANANA_GALLERY_META = [
  {
    src: '/assets/aistudio/image_ff07ead0.png',
    enAlt: 'Chocolate dipped dried banana slices served in a wooden bowl',
    viAlt: 'Chuối sấy dẻo nhúng sô-cô-la đen trưng bày trong tô gỗ',
  },
  {
    src: '/assets/aistudio/image_48ac3d97.png',
    enAlt: 'Top view of dark chocolate dipped soft dried banana slices beside wooden bowl',
    viAlt: 'Góc nhìn từ trên xuống các lát chuối sấy dẻo nhúng sô-cô-la đen cùng tô gỗ',
  },
  {
    src: '/assets/aistudio/image_d0195830.png',
    enAlt: 'Half-dipped dark chocolate dried banana slices arranged cleanly beside a wooden bowl',
    viAlt: 'Cận cảnh các lát chuối sấy dẻo nhúng một nửa sô-cô-la đen xếp cạnh tô gỗ',
  },
];

const CHOCO_MANGO_GALLERY_META = [
  {
    src: '/assets/aistudio/image_fa13bcbb.png',
    enAlt: 'Chocolate dipped dried mango slices served in a wooden bowl',
    viAlt: 'Xoài sấy dẻo nhúng sô-cô-la đen trưng bày trong tô gỗ',
  },
  {
    src: '/assets/aistudio/image_b8bbe99c.png',
    enAlt: 'Half-dipped dark chocolate dried mango slices fanned beside a wooden bowl',
    viAlt: 'Cận cảnh các lát xoài sấy dẻo nhúng một nửa sô-cô-la đen xếp cạnh tô gỗ',
  },
];

const CHOCO_CUT_MANGO_GALLERY_META = [
  {
    src: '/assets/aistudio/image_62565284.png',
    enAlt: 'Chocolate dipped cut dried mango pieces served in a wooden bowl',
    viAlt: 'Xoài cắt sấy dẻo nhúng sô-cô-la đen trưng bày trong tô gỗ',
  },
  {
    src: '/assets/aistudio/image_63cce76d.png',
    enAlt: 'Bite-sized cut dried mango pieces dipped halfway in dark chocolate beside a wooden bowl',
    viAlt: 'Cận cảnh các miếng xoài cắt sấy dẻo nhúng một nửa sô-cô-la đen xếp cạnh tô gỗ',
  },
];

const SOFT_DRIED_ORANGE_GALLERY_META = [
  {
    src: '/src/assets/images/orange_bowl_clean_1797303604660.jpg',
    enAlt: 'Soft dried Navel orange slices served in a wooden bowl',
    viAlt: 'Cam sấy dẻo (dạng lát) Navel trưng bày trong tô gỗ',
  },
  {
    src: '/assets/aistudio/image_78897620.png',
    enAlt: 'Bulk vacuum-sealed PE bag of soft dried orange slices for wholesale packing',
    viAlt: 'Túi PE đóng gói hàng xá (bulk) cam sấy dẻo dạng lát cho phân phối sỉ',
  },
];

const CHOCO_ORANGE_GALLERY_META = [
  {
    src: '/assets/aistudio/image_a54cacb0.png',
    enAlt: 'Chocolate dipped dried orange slices served in a wooden bowl',
    viAlt: 'Cam sấy dẻo nhúng sô-cô-la đen trưng bày trong tô gỗ',
  },
  {
    src: '/assets/aistudio/image_df4c0d96.png',
    enAlt: 'Half-dipped dark chocolate dried orange slices fanned beside a wooden bowl',
    viAlt: 'Cận cảnh các lát cam sấy dẻo nhúng một nửa sô-cô-la đen xếp cạnh tô gỗ',
  },
];

const CHOCO_CUT_ORANGE_GALLERY_META = [
  {
    src: '/assets/aistudio/image_3cfd2827.png',
    enAlt: 'Chocolate dipped cut dried orange wedges served in a wooden bowl',
    viAlt: 'Cam cắt sấy dẻo nhúng sô-cô-la đen trưng bày trong tô gỗ',
  },
  {
    src: '/assets/aistudio/image_f8268aaa.png',
    enAlt: 'Bite-sized cut dried orange wedges dipped halfway in dark chocolate beside a wooden bowl',
    viAlt: 'Cận cảnh các miếng cam cắt sấy dẻo nhúng một nửa sô-cô-la đen xếp cạnh tô gỗ',
  },
];

const CHOCO_PINEAPPLE_GALLERY_META = [
  {
    src: '/assets/aistudio/image_0ba347d9.png',
    enAlt: 'Chocolate dipped dried pineapple rings served in a wooden bowl',
    viAlt: 'Dứa sấy dẻo nhúng sô-cô-la đen trưng bày trong tô gỗ',
  },
  {
    src: '/assets/aistudio/image_17623e8e.png',
    enAlt: 'Half-dipped dark chocolate dried pineapple slices fanned beside a wooden bowl',
    viAlt: 'Cận cảnh các khoanh dứa sấy dẻo nhúng một nửa sô-cô-la đen xếp cạnh tô gỗ',
  },
];

const CHOCO_CUT_PINEAPPLE_GALLERY_META = [
  {
    src: '/assets/aistudio/image_c11ebb08.png',
    enAlt: 'Chocolate dipped cut dried pineapple pieces served in a wooden bowl',
    viAlt: 'Dứa cắt sấy dẻo nhúng sô-cô-la đen trưng bày trong tô gỗ',
  },
];

const UNSWEETENED_MANGO_GALLERY_META = [
  {
    src: '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
    enAlt: 'Soft dried unsweetened mango slices served in a wooden bowl',
    viAlt: 'Xoài sấy dẻo không đường trưng bày trong tô gỗ',
  },
  {
    src: '/src/assets/images/mango_slices_clean_1797300633774.jpg',
    enAlt: 'Golden unsweetened soft dried mango slices spread flat',
    viAlt: 'Các lát xoài sấy dẻo không đường vàng tự nhiên trải đều',
  },
];

const UNSWEETENED_BANANA_GALLERY_META = [
  {
    src: '/src/assets/images/banana_unsweetened_bowl_clean_1797845247963.jpg',
    enAlt: 'Soft dried unsweetened banana pieces served in a wooden bowl',
    viAlt: 'Chuối sấy dẻo không đường trưng bày trong tô gỗ',
  },
];

const MANGO_BAR_GALLERY_META = [
  {
    src: '/src/assets/images/mango_bar_tray_clean_1797845248881.jpg',
    enAlt: 'Golden mango fruit bars arranged in a wooden serving dish',
    viAlt: 'Thanh xoài sấy dẻo (Mango Bar) vàng óng bày trong khay gỗ',
  },
  {
    src: '/src/assets/images/mango_bar_wrapped_clean_1797845248454.jpg',
    enAlt: 'Individually clear-wrapped mango fruit bars close-up',
    viAlt: 'Cận cảnh thanh xoài sấy dẻo đóng gói riêng lẻ trong túi trong suốt',
  },
  {
    src: '/src/assets/images/mango_bar_nuts_wrapped_clean_1797845250516.jpg',
    enAlt: 'Assorted individually wrapped mango bars with seeds and nuts',
    viAlt: 'Thanh xoài sấy dẻo đóng gói riêng lẻ phiên bản kết hợp hạt dinh dưỡng',
  },
];

const PASSION_BAR_GALLERY_META = [
  {
    src: '/src/assets/images/passion_fruit_bar_tray_clean_1797919478718.jpg',
    enAlt: 'Pressed passion fruit bars arranged upright in a wooden dish',
    viAlt: 'Thanh chanh dây sấy dẻo (Passion Fruit Bar) bày trong khay gỗ',
  },
];

const GUAVA_BAR_GALLERY_META = [
  {
    src: '/assets/aistudio/image_62da50d9.png',
    enAlt: 'Four pressed guava fruit bars arranged upright in a wooden dish',
    viAlt: 'Thanh ổi sấy dẻo (Guava Bar) bày trong khay gỗ',
  },
];

const RED_DRAGON_BAR_GALLERY_META = [
  {
    src: '/src/assets/images/red_dragon_bar_tray_clean_1797920680895.jpg',
    enAlt: 'Four pressed red dragon fruit bars arranged upright in a wooden dish',
    viAlt: 'Thanh thanh long đỏ sấy dẻo (Red Dragon Fruit Bar) bày trong khay gỗ',
  },
];

const PAPAYA_BAR_GALLERY_META = [
  {
    src: '/src/assets/images/papaya_bar_tray_clean_1797921632405.jpg',
    enAlt: 'Four pressed coral-orange papaya fruit bars arranged upright in a wooden dish',
    viAlt: 'Thanh đu đủ sấy dẻo (Papaya Bar) bày trong khay gỗ',
  },
];

const JACKFRUIT_BAR_GALLERY_META = [
  {
    src: '/assets/aistudio/image_da24e276.png',
    enAlt: 'Four pressed golden-orange jackfruit bars arranged upright in a wooden dish',
    viAlt: 'Thanh mít sấy dẻo (Jackfruit Bar) bày trong khay gỗ',
  },
];

const PINEAPPLE_BAR_GALLERY_META = [
  {
    src: '/src/assets/images/pineapple_bar_tray_clean_1797923118706.jpg',
    enAlt: 'Four pressed golden-amber pineapple fruit bars arranged upright in a wooden dish',
    viAlt: 'Thanh dứa sấy dẻo (Pineapple Bar) bày trong khay gỗ',
  },
];

const POMELO_PASSION_GALLERY_META = [
  {
    src: '/assets/aistudio/image_53d4aaa1.png',
    enAlt: 'Soft dried pomelo peel infused with passion fruit juice served in a wooden bowl',
    viAlt: 'Vỏ bưởi sấy dẻo vị chanh dây trưng bày trong tô gỗ',
  },
];

function SoftDriedPomeloPassionFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Lợi ích nổi bật của vỏ bưởi &amp; chanh dây
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Sự kết hợp giữa vỏ bưởi giàu chất xơ, tinh dầu tự nhiên và nước ép chanh dây chín tạo nên món ăn vặt nhiệt đới thơm ngon, cân bằng giữa sức khỏe và hương vị:
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tiêu hóa &amp; kiểm soát cân nặng
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Vỏ bưởi giàu chất xơ thực phẩm và pectin tự nhiên giúp cải thiện nhu động ruột, tạo cảm giác no lâu và hỗ trợ giảm hấp thu cholesterol xấu (LDL).
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giàu polyphenol &amp; chất chống oxy hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hợp chất flavonoid đặc trưng trong vỏ bưởi (như naringin) góp phần trung hòa gốc tự do, bảo vệ tế bào, hỗ trợ tim mạch và kháng khuẩn tự nhiên.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường đề kháng &amp; hương thơm sảng khoái
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Nước ép chanh dây bổ sung vitamin tự nhiên và vị chua thanh quyến rũ, hòa quyện cùng tinh dầu bưởi mang lại cảm giác the mát, dễ chịu nơi cổ họng.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói &amp; hợp tác OEM/ODM
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Lê Trung Thiên cung cấp linh hoạt các lựa chọn đóng gói phù hợp phân phối bán lẻ và xuất khẩu:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, hũ/hộp tùy chỉnh theo thương hiệu riêng (OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 12 kg (4 kg &times; 3 túi PE).
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ nhãn phụ đa ngôn ngữ:</strong> EN/FR/JP/KR/AR/ES... cùng chứng nhận BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
            </li>
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Key Benefits of Pomelo Peel &amp; Passion Fruit
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Pairing nutrient-dense pomelo peel with vibrant passion fruit juice delivers a refreshing tropical snack balanced in both flavor and wellness value:
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Digestive Health &amp; Weight Management
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Pomelo peel is naturally rich in dietary fiber and pectin, helping support healthy digestion, promote satiety, and assist in managing LDL cholesterol levels.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Rich in Polyphenols &amp; Natural Antioxidants
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Beneficial citrus polyphenols such as naringin help neutralize free radicals, protect cells from oxidative stress, and support cardiovascular wellness.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Immune Support &amp; Refreshing Citrus Aroma
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Passion fruit juice contributes natural vitamins and tangy tropical depth alongside invigorating pomelo essential oils for a clean, uplifting finish.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Packaging Options &amp; OEM/ODM Readiness
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien offers flexible packing formats tailored for retail shelves and international bulk distribution:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, or jars/boxes customized for private label (OEM/ODM).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk export packing:</strong> 12 kg cartons (4 kg &times; 3 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Multilingual labeling support:</strong> EN/FR/JP/KR/AR/ES... backed by BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, and SMETA certifications.
          </li>
        </ul>
      </section>
    </div>
  );
}

function PineappleBarFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về THANH DỨA SẤY DẺO (PINEAPPLE BAR)
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Thanh dứa sấy dẻo (Pineapple Bar) Lê Trung Thiên được chế biến từ 95% dứa (thơm) chín tuyển chọn tại Việt Nam, nghiền mịn và ép nhẹ thành từng thanh dẻo mềm màu vàng hổ phách bắt mắt. Sản phẩm lưu giữ những thớ dứa tự nhiên, hương thơm tươi mát và vị chua ngọt hài hòa đặc trưng của dứa chín cây.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Thiết kế dạng thanh nhỏ gọn đóng gói riêng lẻ giúp dễ kiểm soát khẩu phần, chống ẩm tối ưu và tiện lợi mang theo khi đi làm, đi học, tập luyện hay du lịch.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp linh hoạt cả dạng đóng gói bán lẻ OEM/ODM nhãn hàng riêng lẫn thùng sỉ xuất khẩu 10 kg đáp ứng tiêu chuẩn các thị trường EU, Mỹ, Nhật Bản, Hàn Quốc và Trung Đông.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Lợi ích của dứa — thành phần chính của thanh dứa sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chiếm 95% thành phần mỗi thanh, dứa nổi bật với hàm lượng vitamin C, mangan và enzyme bromelain độc đáo mang đến nhiều lợi ích thiết thực cho sức khỏe.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ phục hồi mô &amp; tái tạo da
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Sự kết hợp giữa vitamin C, mangan và bromelain thúc đẩy phục hồi mô, tái tạo làn da và đẩy nhanh quá trình hồi phục cơ bắp sau vận động.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Kháng viêm tự nhiên
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Enzyme bromelain trong dứa sở hữu đặc tính kháng viêm tự nhiên, giúp giảm sưng và bảo vệ cơ thể trước tình trạng viêm mạn tính.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tiêu hóa &amp; hấp thu dưỡng chất
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Bromelain giúp hỗ trợ phân giải protein, cải thiện tiêu hóa nhẹ nhàng và tăng cường khả năng hấp thu chất dinh dưỡng hằng ngày.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ giảm đau &amp; cứng khớp
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Các hoạt chất chống oxy hóa và enzyme tự nhiên giúp hỗ trợ làm dịu cảm giác khó chịu và căng cứng ở khớp cho lối sống năng động.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Thanh tiện lợi 15g hoặc 30g đóng túi PET trong suốt hoặc bao bì tùy chỉnh theo thương hiệu riêng (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 10 kg gồm các thanh đóng gói riêng lẻ chống ẩm.
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng nghiên cứu và công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây, nâng cao giá trị nông sản Việt Nam và thúc đẩy phát triển nông nghiệp bền vững.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about PINEAPPLE BAR
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien Pineapple Bar is crafted from 95% sun-ripened Vietnamese pineapple, blended and gently pressed into a golden-amber chewy fruit bar with tender pineapple bits and lively sweet-tart flavor. Careful temperature control preserves its natural aroma and wholesome tropical character.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Designed as individually wrapped single-serve bars, it offers effortless portion control, moisture-barrier protection, and grab-and-go convenience for work, school, workouts, or travel.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          We support both private-label OEM/ODM retail packs and 10 kg wholesale export cartons tailored for international markets across the EU, USA, Japan, South Korea, and the Middle East.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Benefits of pineapple, main ingredient of Pineapple Bar
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Making up 95% of every bar, pineapple is naturally rich in Vitamin C, manganese, and bromelain — a unique plant enzyme valued for everyday wellness.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Tissue Repair &amp; Recovery
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Vitamin C, manganese, and bromelain work together to promote tissue repair, skin regeneration, and faster post-workout muscle recovery.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Natural Anti-Inflammatory Properties
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Bromelain exhibits natural anti-inflammatory effects that help reduce swelling and protect against chronic inflammation.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Aids Digestion &amp; Nutrient Absorption
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Helps break down dietary proteins smoothly to support comfortable digestion and improved nutrient absorption.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Joint Comfort
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Natural enzymes and antioxidants help ease joint discomfort and stiffness for an active everyday lifestyle.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Single-serve 15 g or 30 g bars in clear PET bags or custom private-label packaging (OEM/ODM supported).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 10 kg with individually wrapped bars for moisture protection.
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies research and technology to preserve the natural flavors of fruits, elevate the value of Vietnamese agriculture, and promote sustainable development.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function JackfruitBarFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về THANH MÍT SẤY DẺO (JACKFRUIT BAR)
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Thanh mít sấy dẻo (Jackfruit Bar) Lê Trung Thiên được chế biến từ 95% mít chín tuyển chọn tại Việt Nam, nghiền mịn và ép nhẹ giữ nguyên những sợi mít vàng óng cùng hương thơm nồng nàn đặc trưng. Không sử dụng chất tẩy màu, sản phẩm mang vị ngọt đậm đà tự nhiên và kết cấu dẻo mềm vừa ăn.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Thiết kế dạng thanh nhỏ gọn đóng gói riêng lẻ giúp dễ kiểm soát khẩu phần, chống ẩm tối ưu và tiện lợi mang theo khi đi làm, đi học, tập luyện hay du lịch.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp linh hoạt cả dạng đóng gói bán lẻ OEM/ODM nhãn hàng riêng lẫn thùng sỉ xuất khẩu 10 kg đáp ứng tiêu chuẩn các thị trường EU, Mỹ, Nhật Bản, Hàn Quốc và Trung Đông.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Lợi ích của mít — thành phần chính của thanh mít sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chiếm 95% thành phần mỗi thanh, mít là trái cây nhiệt đới nổi bật với hương thơm quyến rũ, vị ngọt đậm và nguồn dưỡng chất dồi dào tốt cho sức khỏe mỗi ngày.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Sự kết hợp giữa kali, chất xơ và chất chống oxy hóa giúp điều hòa huyết áp bằng cách cân bằng tác động của natri trong cơ thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tiêu hóa &amp; tạo cảm giác no lâu
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng chất xơ tự nhiên dồi dào giúp thúc đẩy nhu động ruột trơn tru, chăm sóc hệ tiêu hóa và duy trì cảm giác no lành mạnh.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm viêm &amp; bảo vệ tế bào
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu hợp chất thực vật tự nhiên như vitamin C, flavonoid và lignan đóng vai trò chất chống oxy hóa giúp bảo vệ tế bào khỏi stress oxy hóa và giảm viêm mạn tính.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Năng lượng cân bằng &amp; tăng sức sống
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Cung cấp vitamin và khoáng chất thiết yếu từ 95% trái cây thật, là món ăn nhẹ nạp năng lượng tiện lợi mọi lúc mọi nơi.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Thanh tiện lợi 15g hoặc 30g đóng túi PET trong suốt hoặc bao bì tùy chỉnh theo thương hiệu riêng (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 10 kg gồm các thanh đóng gói riêng lẻ chống ẩm.
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng nghiên cứu và công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây, nâng cao giá trị nông sản Việt Nam và thúc đẩy phát triển nông nghiệp bền vững.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about JACKFRUIT BAR
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien Jackfruit Bar is crafted from 95% sun-ripened Vietnamese jackfruit, blended and gently pressed to preserve its golden hue, rich tropical aroma, and natural chewy fruit bits. Formulated without sulfites, it offers authentic jackfruit sweetness in a convenient modern snack format.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Designed as individually wrapped single-serve bars, it offers effortless portion control, moisture-barrier protection, and grab-and-go convenience for work, school, workouts, or travel.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          We support both private-label OEM/ODM retail packs and 10 kg wholesale export cartons tailored for international markets across the EU, USA, Japan, South Korea, and the Middle East.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Benefits of jackfruit, main ingredient of Jackfruit Bar
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Making up 95% of every bar, jackfruit is prized for its rich aroma, pleasant natural sweetness, and dense nutritional profile.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Cardiovascular Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Combines potassium, dietary fiber, and antioxidants to help regulate blood pressure by counteracting the effects of sodium.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Aids Digestion &amp; Provides Fiber
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Naturally rich in dietary fiber to support smooth bowel movements, digestive wellness, and lasting satiety.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Reduces Inflammation
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Contains naturally occurring Vitamin C, flavonoids, and lignans that protect cells from oxidative stress and help minimize chronic inflammation.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Balanced Energy &amp; Well-Being
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Packed with essential vitamins and minerals from 95% real fruit for a wholesome energy-boosting snack anytime, anywhere.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Single-serve 15 g or 30 g bars in clear PET bags or custom private-label packaging (OEM/ODM supported).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 10 kg with individually wrapped bars for moisture protection.
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies research and technology to preserve the natural flavors of fruits, elevate the value of Vietnamese agriculture, and promote sustainable development.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function PapayaBarFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về THANH ĐU ĐỦ SẤY DẺO (PAPAYA BAR)
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Thanh đu đủ sấy dẻo (Papaya Bar) Lê Trung Thiên được chế biến từ 95% đu đủ chín tuyển chọn tại Việt Nam, nghiền mịn và ép nhẹ thành từng thanh dẻo mềm màu cam đỏ bắt mắt. Sản phẩm lưu giữ vị ngọt dịu nhẹ, thanh mát đặc trưng và hương thơm tự nhiên của đu đủ chín cây.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Thiết kế dạng thanh nhỏ gọn đóng gói riêng lẻ giúp dễ kiểm soát khẩu phần, chống ẩm tối ưu và tiện lợi mang theo khi đi làm, đi học, tập luyện hay du lịch.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp linh hoạt cả dạng đóng gói bán lẻ OEM/ODM nhãn hàng riêng lẫn thùng sỉ xuất khẩu 10 kg đáp ứng tiêu chuẩn các thị trường EU, Mỹ, Nhật Bản, Hàn Quốc và Trung Đông.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Lợi ích của đu đủ — thành phần chính của thanh đu đủ sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chiếm 95% thành phần mỗi thanh, đu đủ là loại trái cây nhiệt đới được yêu thích nhờ vị ngọt dịu và nguồn dưỡng chất thiết yếu như vitamin A, C, kali, lycopene và enzyme papain.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ thị lực sáng khỏe
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu carotenoid như beta-carotene mà cơ thể chuyển hóa thành vitamin A — dưỡng chất thiết yếu giúp bảo vệ mắt khỏi tổn thương oxy hóa và duy trì thị lực rõ nét.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường miễn dịch &amp; bảo vệ tế bào
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng vitamin C, lycopene và dưỡng chất thực vật dồi dào giúp củng cố hệ miễn dịch, thúc đẩy sản sinh collagen, hỗ trợ phục hồi và bảo vệ tế bào trước gốc tự do.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm viêm tự nhiên nhờ enzyme Papain
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Đu đủ chứa papain — enzyme thực vật tự nhiên giúp giảm stress oxy hóa và hỗ trợ hạn chế phản ứng viêm trong cơ thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tốt cho tiêu hóa &amp; năng lượng mỗi ngày
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Cung cấp kali, chất xơ và chất chống oxy hóa hỗ trợ tiêu hóa nhẹ nhàng, tim mạch khỏe mạnh và nạp năng lượng tự nhiên tiện lợi mọi lúc mọi nơi.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Thanh tiện lợi 15g hoặc 30g đóng túi PET trong suốt hoặc bao bì tùy chỉnh theo thương hiệu riêng (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 10 kg gồm các thanh đóng gói riêng lẻ chống ẩm.
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng nghiên cứu và công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây, nâng cao giá trị nông sản Việt Nam và thúc đẩy phát triển nông nghiệp bền vững.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about PAPAYA BAR
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien Papaya Bar is crafted from 95% ripe Vietnamese tropical papaya, finely blended and gently pressed into a tender, chewy fruit bar with a naturally vibrant coral-orange hue. It delivers a light, soothing tropical sweetness and delicate aroma in a convenient modern snack format.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Designed as individually wrapped single-serve bars, it offers effortless portion control, moisture-barrier protection, and grab-and-go convenience for work, school, workouts, or travel.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          We support both private-label OEM/ODM retail packs and 10 kg wholesale export cartons tailored for international markets across the EU, USA, Japan, South Korea, and the Middle East.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Benefits of papaya, main ingredient of Papaya Bar
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Making up 95% of every bar, papaya is naturally rich in vitamins A and C, potassium, lycopene, and papain — bringing everyday wellness into a soft, delicious fruit bar.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Healthy Vision
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Rich in carotenoids like beta-carotene, which the body converts into Vitamin A to help protect the eyes from oxidative damage and support clear, healthy eyesight.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Strengthens Immunity &amp; Protects Cells
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Packed with Vitamin C, lycopene, and phytonutrients that help boost the immune system, promote collagen production, support healing, and protect cells against free radicals.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Reduces Inflammation
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Contains papain, a natural plant enzyme that helps ease oxidative stress and inflammation in the body.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Digestive Vitality &amp; Everyday Energy
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Naturally provides potassium, fiber, and antioxidants supporting gentle digestion, heart wellness, and steady real-fruit energy on the go.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Single-serve 15 g or 30 g bars in clear PET bags or custom private-label packaging (OEM/ODM supported).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 10 kg with individually wrapped bars for moisture protection.
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies research and technology to preserve the natural flavors of fruits, elevate the value of Vietnamese agriculture, and promote sustainable development.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function RedDragonFruitBarFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về THANH THANH LONG ĐỎ SẤY DẺO (RED DRAGON FRUIT BAR)
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Thanh thanh long đỏ sấy dẻo (Red Dragon Fruit Bar) Lê Trung Thiên được chế biến từ 99,9% thịt thanh long đỏ tươi tuyển chọn tại Việt Nam, nghiền mịn và ép nhẹ để giữ nguyên những hạt nhỏ li ti cùng hương thơm dịu tự nhiên. Sản phẩm nổi bật với sắc tím đỏ rực rỡ tự nhiên, kết cấu dẻo mềm xen lẫn độ giòn nhẹ từ hạt và vị ngọt thanh tươi mát.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Thiết kế dạng thanh nhỏ gọn đóng gói riêng lẻ giúp dễ kiểm soát khẩu phần, chống ẩm tối ưu và tiện lợi mang theo khi đi làm, đi học, tập luyện hay du lịch.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp linh hoạt cả dạng đóng gói bán lẻ OEM/ODM nhãn hàng riêng lẫn thùng sỉ xuất khẩu 10 kg đáp ứng tiêu chuẩn các thị trường EU, Mỹ, Nhật Bản, Hàn Quốc và Trung Đông.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Lợi ích của thanh long đỏ — thành phần chính của thanh thanh long đỏ sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chiếm đến 99,9% thành phần mỗi thanh, thanh long đỏ là siêu trái cây nhiệt đới giàu sắc tố chống oxy hóa tự nhiên, axit béo lành mạnh từ hạt và chất xơ prebiotic tốt cho sức khỏe.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chứa betalain (sắc tố đỏ tím tự nhiên) giúp hỗ trợ giảm cholesterol xấu (LDL) và tăng cholesterol tốt (HDL). Những hạt nhỏ bên trong còn cung cấp axit béo omega-3, omega-9, chất béo không bão hòa đơn và flavonoid góp phần bảo vệ mạch máu.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cân bằng hệ tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu chất xơ và prebiotic tự nhiên giúp làm sạch đường tiêu hóa, ngăn ngừa táo bón và nuôi dưỡng hệ vi sinh đường ruột khỏe mạnh.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ cân bằng chuyển hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng chất xơ hòa tan cao giúp duy trì năng lượng ổn định và hỗ trợ chuyển hóa tự nhiên trong cơ thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tươi trẻ làn da &amp; năng lượng bền vững
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Cung cấp vitamin, khoáng chất và chất chống oxy hóa từ 99,9% trái cây thật giúp tiếp thêm sinh lực lành mạnh mỗi ngày trong từng thanh tiện lợi.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Thanh tiện lợi 15g hoặc 30g đóng túi PET trong suốt hoặc bao bì tùy chỉnh theo thương hiệu riêng (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 10 kg gồm các thanh đóng gói riêng lẻ chống ẩm.
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng nghiên cứu và công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây, nâng cao giá trị nông sản Việt Nam và thúc đẩy phát triển nông nghiệp bền vững.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about RED DRAGON FRUIT BAR
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien Red Dragon Fruit Bar is crafted from 99.9% vibrant Vietnamese red dragon fruit flesh, blended and gently pressed to keep its tiny natural seeds and delicate aroma intact. It features a soft chewy texture with a gentle seed crunch, striking natural magenta-purple color, and light refreshing sweetness in a modern snack format.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Designed as individually wrapped single-serve bars, it offers effortless portion control, moisture-barrier protection, and grab-and-go convenience for work, school, workouts, or travel.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          We support both private-label OEM/ODM retail packs and 10 kg wholesale export cartons tailored for international markets across the EU, USA, Japan, South Korea, and the Middle East.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Benefits of red dragon fruit, main ingredient of Red Dragon Fruit Bar
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Making up 99.9% of every bar, red dragon fruit is rich in valuable natural pigments, essential fatty acids from its tiny seeds, and digestive-friendly fiber.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Heart Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Contains natural pigments called betalains that help lower LDL cholesterol while supporting HDL cholesterol levels. The tiny black seeds also provide omega-3 and omega-9 fatty acids, monounsaturated fats, and flavonoids that help protect blood vessels.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Promotes Digestive Balance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              High in dietary fiber and natural prebiotics to help cleanse the digestive tract, prevent constipation, and support a healthy gut microbiome.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Metabolic Balance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Soluble fiber supports steady energy release and balanced everyday metabolism.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Skin Vitality &amp; Sustained Energy
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Delivers natural vitamins, minerals, and antioxidants from 99.9% real fruit flesh for wholesome vitality anytime, anywhere.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Single-serve 15 g or 30 g bars in clear PET bags or custom private-label packaging (OEM/ODM supported).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 10 kg with individually wrapped bars for moisture protection.
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies research and technology to preserve the natural flavors of fruits, elevate the value of Vietnamese agriculture, and promote sustainable development.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function GuavaBarFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về THANH ỔI SẤY DẺO (GUAVA BAR)
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Thanh ổi sấy dẻo (Guava Bar) Lê Trung Thiên được chế biến từ 95% ổi tươi nhiệt đới Việt Nam, nghiền mịn và ép nhẹ thành từng thanh dẻo mềm vừa ăn. Quy trình kiểm soát nhiệt độ cẩn thận giúp lưu giữ trọn vẹn hương thơm đặc trưng, vị chua thanh dịu nhẹ và hậu ngọt tự nhiên của quả ổi chín.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Thiết kế dạng thanh nhỏ gọn đóng gói riêng lẻ giúp dễ kiểm soát khẩu phần, chống ẩm tối ưu và tiện lợi mang theo khi đi làm, đi học, tập luyện hay du lịch.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp linh hoạt cả dạng đóng gói bán lẻ OEM/ODM nhãn hàng riêng lẫn thùng sỉ xuất khẩu 10 kg đáp ứng tiêu chuẩn các thị trường EU, Mỹ, Nhật Bản, Hàn Quốc và Trung Đông.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Lợi ích của quả ổi — thành phần chính của thanh ổi sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Ổi là loại trái cây nhiệt đới giàu dinh dưỡng nổi bật với hàm lượng vitamin C và chất chống oxy hóa cao. Chiếm 95% thành phần mỗi thanh, ổi mang đến nhiều lợi ích thiết thực cho sức khỏe hằng ngày.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hàm lượng Vitamin C dồi dào
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Tăng cường sức đề kháng, hỗ trợ hệ miễn dịch khỏe mạnh và thúc đẩy tổng hợp collagen giúp làn da săn chắc, đàn hồi.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giàu chất chống oxy hóa (Polyphenol &amp; Carotenoid)
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giúp trung hòa gốc tự do, bảo vệ tế bào và góp phần làm chậm quá trình lão hóa da tự nhiên.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Bổ sung chất xơ và vi chất thiết yếu
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hỗ trợ hệ tiêu hóa hoạt động trơn tru, đồng thời góp phần cân bằng nội tiết và chuyển hóa năng lượng cho cơ thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Nguồn năng lượng tự nhiên tiện lợi
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Dạng thanh ép gọn nhẹ đóng gói riêng giúp nạp năng lượng lành mạnh từ trái cây thật mọi lúc mọi nơi mà không bị dây bẩn.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Thanh tiện lợi 15g hoặc 30g đóng túi PET trong suốt hoặc bao bì tùy chỉnh theo thương hiệu riêng (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 10 kg gồm các thanh đóng gói riêng lẻ chống ẩm.
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng nghiên cứu và công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây, nâng cao giá trị nông sản Việt Nam và thúc đẩy phát triển nông nghiệp bền vững.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about GUAVA BAR
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien Guava Bar is crafted from 95% real Vietnamese tropical guava, finely blended and gently pressed into a tender, chewy fruit bar. Careful temperature control preserves its natural olive-gold color, signature guava aroma, subtle tartness, and lingering sweet aftertaste.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Designed as individually wrapped single-serve bars, it offers effortless portion control, moisture-barrier protection, and grab-and-go convenience for work, school, workouts, or travel.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          We support both private-label OEM/ODM retail packs and 10 kg wholesale export cartons tailored for international markets across the EU, USA, Japan, South Korea, and the Middle East.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Benefits of guava, main ingredient of Guava Bar
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Guava is a powerhouse tropical fruit celebrated for its remarkably high Vitamin C content and rich antioxidant profile. Making up 95% of every bar, it brings everyday wellness benefits to a convenient snack format.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Rich in Vitamin C
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Helps strengthen the immune system and supports natural collagen production for healthy skin elasticity.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Packed with Antioxidants (Polyphenols &amp; Carotenoids)
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Helps neutralize free radicals, protect cells, and slow visible signs of skin aging naturally.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Dietary Fiber &amp; Micronutrients
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Supports smooth digestive function while contributing to balanced endocrine and metabolic health.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Natural On-the-Go Energy Boost
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Individually wrapped single-serve portions provide wholesome real-fruit energy anytime, anywhere without mess.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Single-serve 15 g or 30 g bars in clear PET bags or custom private-label packaging (OEM/ODM supported).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 10 kg with individually wrapped bars for moisture protection.
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies research and technology to preserve the natural flavors of fruits, elevate the value of Vietnamese agriculture, and promote sustainable development.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function PassionFruitBarFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về THANH CHANH DÂY SẤY DẺO (PASSION FRUIT BAR)
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Thanh chanh dây sấy dẻo (Passion Fruit Bar) Lê Trung Thiên được chế biến từ 93,3% chanh dây tươi vùng cao nguyên Việt Nam, nghiền mịn và ép nhẹ thành từng thanh dẻo mềm vừa ăn. Nhờ quy trình kiểm soát nhiệt độ cẩn thận, sản phẩm lưu giữ sắc nâu hồng tự nhiên, hương thơm nồng nàn và vị chua ngọt hài hòa đặc trưng của chanh dây chín.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Định dạng thanh nhỏ gọn đóng gói riêng lẻ giúp dễ kiểm soát khẩu phần, chống ẩm tối ưu và tiện lợi mang theo khi đi làm, đi học, du lịch hay vận động ngoài trời.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp linh hoạt cả dạng đóng gói bán lẻ OEM/ODM nhãn hàng riêng lẫn thùng sỉ xuất khẩu 10 kg đáp ứng tiêu chuẩn các thị trường EU, Mỹ, Nhật Bản, Hàn Quốc và Trung Đông.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Lợi ích của chanh dây — thành phần chính của thanh chanh dây sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chanh dây là loại quả nhiệt đới giàu dinh dưỡng với hương thơm đặc trưng và vị chua thanh sảng khoái. Chiếm đến 93,3% thành phần thanh, chanh dây mang đến nhiều lợi ích thiết thực cho sức khỏe hằng ngày.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tiêu hóa và ngăn ngừa táo bón
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu chất xơ tự nhiên giúp thúc đẩy hoạt động đường ruột khỏe mạnh, điều hòa tiêu hóa và hỗ trợ phòng ngừa táo bón hiệu quả.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường hệ miễn dịch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng vitamin C cao trong chanh dây giúp củng cố hàng rào miễn dịch và hỗ trợ cơ thể phục hồi nhanh hơn trước các triệu chứng cảm nhẹ.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Bảo vệ mắt, làn da và sức khỏe gan
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chứa dồi dào chất chống oxy hóa và vi chất thiết yếu giúp duy trì sức khỏe tế bào, nuôi dưỡng làn da tươi tắn, bảo vệ thị lực và hỗ trợ chức năng gan.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tiện lợi kiểm soát khẩu phần mỗi ngày
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Dạng thanh ép gọn nhẹ đóng gói riêng giúp thưởng thức vị chua ngọt tươi mới từ 93,3% trái cây thật mọi lúc mọi nơi mà không bị dây bẩn.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Thanh tiện lợi 15g hoặc 30g đóng túi PET trong suốt hoặc bao bì tùy chỉnh theo thương hiệu riêng (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 10 kg gồm các thanh đóng gói riêng lẻ chống ẩm.
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng nghiên cứu và công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây, nâng cao giá trị nông sản Việt Nam và thúc đẩy phát triển nông nghiệp bền vững.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about PASSION FRUIT BAR
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien Passion Fruit Bar is crafted from 93.3% real Central Highlands passion fruit, finely blended and gently pressed into a tender, chewy fruit bar. Careful temperature control preserves its natural reddish-amber hue, vibrant tropical aroma, and refreshing sweet-tart taste.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Designed as individually wrapped single-serve bars, it offers effortless portion control, moisture-barrier protection, and grab-and-go convenience for work, school, travel, or outdoor activities.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          We support both private-label OEM/ODM retail packs and 10 kg wholesale export cartons tailored for international markets across the EU, USA, Japan, South Korea, and the Middle East.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Benefits of passion fruit, main ingredient of Passion Fruit Bar
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Passion fruit is a naturally nutrient-dense tropical fruit loved for its refreshing aroma and lively sweet-tart character. Making up 93.3% of each bar, it offers practical everyday wellness benefits.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Digestion &amp; Prevents Constipation
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Rich in dietary fiber that promotes a healthy digestive tract and helps regulate bowel movements naturally.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Boosts Immunity
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              High in Vitamin C to help strengthen the immune system and support faster recovery from minor seasonal illnesses like colds.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Protects Eyes, Skin, and Liver Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Packed with natural antioxidants and vital micronutrients that help maintain overall cellular wellness, skin vitality, eye function, and liver support.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Convenient Everyday Portion Control
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Individually wrapped single-serve portions let you enjoy bright tangy flavor from 93.3% real fruit anytime, anywhere without mess.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Convenient single-serve sizes (15 g or 30 g per bar) packed in clear PET bags or customized private-label OEM/ODM packaging.
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 10 kg containing individually wrapped moisture-barrier bars.
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies research and technology to preserve the natural flavors of fruits, elevate the value of Vietnamese agriculture, and promote sustainable development.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function MangoBarFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về THANH XOÀI SẤY DẺO (MANGO BAR)
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Thanh xoài sấy dẻo (Mango Bar) Lê Trung Thiên được chế biến từ 95% xoài chín mọng vùng nhiệt đới Việt Nam, xay nhuyễn và ép nhẹ thành từng thanh dẻo mềm vừa ăn. Nhờ quy trình kiểm soát nhiệt độ cẩn thận, mỗi thanh xoài giữ trọn sắc vàng cam rực rỡ, hương thơm dịu đặc trưng và vị chua ngọt hài hòa của trái xoài thật.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Với định dạng đóng gói riêng từng thanh tiện lợi (15g hoặc 30g), sản phẩm rất dễ kiểm soát khẩu phần, đảm bảo vệ sinh và phù hợp mang theo khi đi làm, đi học, du lịch hay luyện tập thể thao.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Bên cạnh dòng thanh xoài nguyên bản, Lê Trung Thiên còn hỗ trợ tùy chỉnh công thức (kết hợp hạt dinh dưỡng, ngũ cốc) và bao bì nhãn hàng riêng OEM/ODM đáp ứng tiêu chuẩn xuất khẩu sang các thị trường EU, Mỹ, Nhật Bản, Hàn Quốc và Trung Đông.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Lợi ích của xoài — thành phần chính của thanh xoài sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Xoài là loại trái cây nhiệt đới giàu dinh dưỡng với hương vị ngọt thanh và nguồn năng lượng tự nhiên. Chiếm đến 95% thành phần sản phẩm, xoài giúp Mango Bar mang lại nhiều lợi ích thiết thực cho sức khỏe hằng ngày.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cải thiện sức khỏe tiêu hóa và đường ruột
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Xoài giàu cả chất xơ hòa tan và chất xơ không hòa tan. Chất xơ hòa tan hỗ trợ hấp thu dưỡng chất và cân bằng cholesterol, trong khi chất xơ không hòa tan giúp tăng thể tích phân, ngăn ngừa táo bón và nuôi dưỡng lợi khuẩn đường ruột.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giàu vitamin, khoáng chất và chất chống oxy hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Cung cấp vitamin A, C cùng các chất chống oxy hóa tự nhiên hỗ trợ tăng cường sức đề kháng, nuôi dưỡng làn da tươi trẻ và bảo vệ tế bào trước tác nhân oxy hóa.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Nguồn năng lượng tiện lợi mang theo mọi lúc
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Định dạng thanh nhỏ gọn đóng gói riêng giúp bổ sung năng lượng nhanh chóng, sạch sẽ từ 95% trái cây thật cho học sinh, nhân viên văn phòng và người thường xuyên vận động.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ cân bằng cholesterol và tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng chất xơ hòa tan và khoáng chất tự nhiên trong xoài góp phần duy trì mức cholesterol ổn định và hỗ trợ sức khỏe tim mạch.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Thanh tiện lợi 15g hoặc 30g đóng túi PET trong suốt hoặc bao bì tùy chỉnh theo thương hiệu riêng (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 10 kg gồm các thanh đóng gói riêng lẻ chống ẩm.
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng nghiên cứu và công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây, nâng cao giá trị nông sản Việt Nam và thúc đẩy phát triển nông nghiệp bền vững.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about MANGO BAR
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien Mango Bar is crafted from 95% real sun-ripened Vietnamese mangoes, smoothly blended and gently pressed into a tender, chewy fruit bar. Careful temperature control preserves the vibrant golden-orange color, authentic tropical aroma, and bright sweet-tart flavor of fresh mango.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Designed in convenient individually wrapped single-serve bars (15 g or 30 g), it offers effortless portion control, moisture-barrier protection, and grab-and-go convenience for work, school, travel, or active lifestyles.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Alongside the classic pure mango bar, Le Trung Thien supports customized formulations (such as nut and seed blends) and private-label OEM/ODM packaging tailored to export standards in the EU, USA, Japan, South Korea, and the Middle East.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Benefits of mango, main ingredient of Mango Bar
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Mango is a beloved tropical fruit bursting with natural sweetness and vital nutrients. Making up 95% of every bar, real mango delivers wholesome everyday nourishment in a satisfying chew.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Improve Digestive and Gut Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Mangoes are rich in both soluble and insoluble fibers. Soluble fiber supports nutrient absorption and balanced cholesterol levels, while insoluble fiber adds bulk to stool, helps prevent constipation, and nourishes beneficial gut bacteria.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Rich in Vitamins, Minerals &amp; Antioxidants
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Naturally packed with vitamins A and C alongside protective antioxidants that help support immune health, skin vitality, and everyday cellular wellness.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Convenient Clean Energy On the Go
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Individually wrapped single-serve portions provide quick, mess-free energy from 95% real fruit for students, busy professionals, and active consumers.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Balanced Cholesterol &amp; Heart Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Soluble dietary fiber and natural minerals in mango help support healthy cholesterol balance and overall cardiovascular wellness.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Convenient single-serve sizes (15 g or 30 g per bar) packed in clear PET bags or customized private-label OEM/ODM packaging.
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 10 kg containing individually wrapped moisture-barrier bars.
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies research and technology to preserve the natural flavors of fruits, elevate the value of Vietnamese agriculture, and promote sustainable development.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function SoftDriedUnsweetenedBananaFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về CHUỐI SẤY DẺO KHÔNG ĐƯỜNG
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chuối sấy dẻo không đường Lê Trung Thiên được chế biến từ những trái chuối chín tự nhiên tuyển chọn tại Việt Nam bằng công nghệ sấy nhiệt độ thấp tiên tiến. Quá trình sấy nhẹ giúp bảo toàn màu vàng nâu óng đẹp mắt, hương thơm chuối chín đặc trưng và kết cấu dẻo mềm mà hoàn toàn không cần thêm đường tinh luyện hay chất tạo ngọt nhân tạo.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Đáp ứng xu hướng tiêu dùng nhãn sạch (clean-label) tại các thị trường quốc tế khắt khe như EU, Mỹ, Nhật Bản, Hàn Quốc và Trung Đông, chúng tôi cung cấp linh hoạt cả dạng đóng gói bán lẻ OEM/ODM nhãn hàng riêng lẫn thùng sỉ xuất khẩu 20 kg theo yêu cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Sản phẩm lý tưởng để thưởng thức trực tiếp như món ăn vặt lành mạnh hằng ngày, cung cấp năng lượng nhanh trước hoặc sau khi vận động, hoặc phối trộn cùng hạt dinh dưỡng, ngũ cốc ăn sáng, sữa chua và các công thức bánh kẹo, thanh năng lượng tự nhiên.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Lợi ích của chuối — thành phần chính của chuối sấy dẻo không đường
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chuối là nguồn năng lượng và dưỡng chất thiết yếu cô đọng của tự nhiên. Giàu vitamin, khoáng chất và chất xơ prebiotic, chuối giúp tăng cường miễn dịch, hỗ trợ tiêu hóa, cân bằng huyết áp và duy trì sức bền dẻo dai mỗi ngày.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường hệ miễn dịch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chuối chứa vitamin B6 và vitamin C — những dưỡng chất thiết yếu để tổng hợp protein miễn dịch và chất chống oxy hóa. Là một prebiotic tự nhiên, chuối còn nuôi dưỡng lợi khuẩn đường ruột, giúp tăng sức đề kháng và khả năng phục hồi của cơ thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tim mạch và kiểm soát huyết áp
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng kali cao trong chuối giúp điều hòa nhịp tim và cân bằng lượng natri, góp phần duy trì huyết áp ổn định và bảo vệ sức khỏe tim mạch.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cải thiện cân bằng tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Tinh bột kháng và chất xơ prebiotic trong chuối hỗ trợ hệ vi sinh đường ruột khỏe mạnh, giảm đầy hơi và giúp tiêu hóa êm ái. Chuối chín cung cấp chất xơ hòa tan giúp tạo cảm giác no lâu và dễ chịu đường ruột.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường thể lực và sức bền
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Với lượng glucose tự nhiên và carbohydrate dễ tiêu hóa, chuối mang lại nguồn năng lượng nhanh cho vận động viên và người năng động, hỗ trợ phục hồi cơ bắp và duy trì sức bền sau khi vận động.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Chắc khỏe xương và tăng hấp thu khoáng chất
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Các hợp chất prebiotic trong chuối giúp tăng cường khả năng hấp thu canxi và mật độ xương, trong khi kali giúp trung hòa tải lượng axit có thể làm yếu xương, hỗ trợ bảo vệ hệ xương lâu dài.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng nghiên cứu và công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây, nâng cao giá trị nông sản Việt Nam và thúc đẩy phát triển nông nghiệp bền vững.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about SOFT DRIED BANANA (NO ADDED SUGAR)
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien Soft Dried Banana (No Added Sugar) is crafted from carefully selected ripe Vietnamese bananas using gentle low-temperature dehydration technology. Every piece preserves its rich golden-brown appearance, authentic ripe banana aroma, and tender chewy texture with zero added refined sugar or artificial sweeteners.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Tailored for growing clean-label demand across the EU, USA, Japan, South Korea, and the Middle East, we offer both private-label OEM/ODM retail pouches and wholesale 20 kg bulk export cartons.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Enjoy directly as a wholesome everyday snack or quick pre- and post-workout energy boost, or blend into trail mixes, breakfast cereals, yogurt bowls, baked goods, and natural energy bars.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Benefits of banana, main ingredient of soft dried banana
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Bananas are nature&rsquo;s compact source of energy and essential nutrients. Rich in vitamins, minerals, and prebiotic fibers, they help strengthen immunity, support digestion, balance blood pressure, and maintain sustained vitality.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Strengthen the Immune System
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Bananas contain vitamin B6 and vitamin C, essential for producing immune proteins and antioxidants. As a natural prebiotic, bananas also nurture beneficial gut bacteria, enhancing the body&rsquo;s ability to fight infections and maintain overall resilience.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Heart Function and Blood Pressure Control
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              High in potassium, bananas help regulate heart rhythm and reduce sodium levels, contributing to lower blood pressure and better cardiovascular balance.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Improve Digestive Balance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Resistant starch and prebiotic fibers in bananas support gut health, ease bloating, and promote smooth digestion. Ripe bananas provide soluble fiber that aids satiety and intestinal comfort.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Physical Performance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              With natural glucose and easy-to-digest carbohydrates, bananas deliver quick energy for athletes and active individuals, supporting muscle recovery and endurance after physical activity.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Strengthen Bones and Improve Mineral Absorption
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Prebiotic compounds in bananas enhance calcium absorption and bone density, while potassium neutralizes acid loads that can weaken bones, helping preserve skeletal health over time.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies research and technology to preserve the natural flavors of fruits, elevate the value of Vietnamese agriculture, and promote sustainable development.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function SoftDriedUnsweetenedMangoFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về XOÀI SẤY DẺO KHÔNG ĐƯỜNG
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Xoài sấy dẻo không đường Lê Trung Thiên giữ trọn 100% vị ngọt chua thanh tự nhiên của những trái xoài chín mọng vùng Đồng bằng Sông Cửu Long. Sản phẩm được chế biến bằng công nghệ sấy bơm nhiệt nhiệt độ thấp tiên tiến, giúp bảo toàn màu vàng ươm, hương thơm nhiệt đới đặc trưng và kết cấu dẻo mềm mà hoàn toàn không cần thêm đường tinh luyện.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Đáp ứng xu hướng tiêu dùng nhãn sạch (clean-label) tại các thị trường khắt khe như EU, Mỹ, Nhật Bản, Hàn Quốc và Israel, chúng tôi cung cấp linh hoạt cả dạng bán sỉ thùng lớn lẫn dịch vụ gia công OEM/ODM nhãn hàng riêng theo yêu cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Sản phẩm lý tưởng để thưởng thức trực tiếp như món ăn vặt lành mạnh hằng ngày, phối trộn cùng hạt dinh dưỡng, ngũ cốc ăn sáng, sữa chua, salad trái cây hoặc ứng dụng làm nguyên liệu cao cấp trong ngành bánh kẹo và thanh năng lượng tự nhiên.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA 4 pillars.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Lợi ích của xoài, thành phần chính của xoài sấy dẻo không đường
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Xoài không chỉ là loại trái cây nhiệt đới được yêu thích mà còn là trái vàng của thiên nhiên, tràn đầy vị ngọt tự nhiên và sức sống. Đặc biệt khi thưởng thức không thêm đường, xoài bộc lộ trọn vẹn hương vị thuần khiết và giá trị dinh dưỡng cân bằng.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cải thiện sức khỏe tiêu hóa và đường ruột
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Xoài giàu cả chất xơ hòa tan và không hòa tan, hỗ trợ hấp thu dưỡng chất, thúc đẩy nhu động ruột và nuôi dưỡng hệ vi sinh đường ruột cân bằng.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ kiểm soát cân nặng lành mạnh
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Không thêm đường tinh luyện kết hợp hàm lượng chất xơ tự nhiên giúp điều hòa cảm giác thèm ăn, kéo dài cảm giác no và cung cấp năng lượng bền vững.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường sức sống cho làn da và mái tóc
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Vitamin A, C và E dồi dào đóng vai trò chất chống oxy hóa thiết yếu cho quá trình phục hồi da, tổng hợp collagen và nuôi dưỡng mái tóc chắc khỏe.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ cân bằng cholesterol và huyết áp
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chất xơ hòa tan góp phần giảm LDL cholesterol, trong khi lượng kali tự nhiên hỗ trợ cân bằng natri và duy trì huyết áp ổn định.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about SOFT DRIED UNSWEETENED MANGO
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Le Trung Thien Soft Dried Unsweetened Mango captures 100% of the pure sweet-tart taste of ripe Vietnamese mangoes harvested in the Mekong Delta. Using advanced low-temperature heat-pump drying, every slice preserves its vibrant golden hue, tropical aroma, and tender chewy texture with zero added refined sugar.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Crafted to meet growing clean-label demand across the EU, USA, Japan, South Korea, and Israel, we offer both wholesale bulk cartons and custom private-label OEM/ODM packaging tailored to your market.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Enjoy straight from the pouch as a wholesome everyday snack, pair with trail mixes, breakfast cereals, yogurt bowls, and gourmet salads, or incorporate as a premium natural ingredient in bakery and energy-bar formulations.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA 4 pillars.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Benefits of mango, main ingredient of soft dried unsweetened mango
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Mango is more than just a tropical favorite, it&rsquo;s nature&rsquo;s golden fruit, bursting with natural sweetness and vitality. Especially when enjoyed unsweetened, mango reveals its pure flavor and wholesome goodness, offering a perfect balance between indulgence and nourishment.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Improve Digestive and Gut Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Mangoes are an excellent source of soluble and insoluble fiber, supporting nutrient absorption, regular bowel movements, and a resilient gut microbiome.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Healthy Weight Management
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Zero added refined sugar paired with natural fiber helps regulate appetite, prolong satiety, and deliver steady energy throughout the day.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Skin and Hair Vitality
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Abundant vitamins A, C, and E act as powerful antioxidants essential for skin repair, collagen formation, and healthy hair.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Cholesterol &amp; Blood Pressure Balance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Soluble fiber helps lower LDL cholesterol while natural potassium balances sodium levels to support normal cardiovascular function.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedMangoFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về XOÀI SẤY DẺO ÍT ĐƯỜNG
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Xoài sấy dẻo là một trong 3 sản phẩm bán chạy nhất toàn cầu của chúng tôi và dẫn đầu sản lượng xuất khẩu từ Việt Nam. Được sản xuất theo công thức ít đường kiểm soát chặt chẽ nhằm hoàn thiện kết cấu dẻo mềm và nâng cao độ ổn định khi bảo quản, món ăn vặt đích thực này mang lại hương vị được ưa chuộng rộng rãi. Sản phẩm đã khẳng định thành công tại các thị trường khắt khe trên thế giới với dấu ấn xuất khẩu mạnh mẽ sang EU, Mỹ, Israel, Hàn Quốc, Thái Lan và Philippines.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp bán sỉ số lượng lớn và giải pháp gia công OEM nhãn hàng riêng linh hoạt theo nhu cầu doanh nghiệp của bạn. Chúng tôi cũng cung cấp túi xoài sấy dẻo đóng gói sẵn cho bán lẻ dưới thương hiệu Lê Trung Thiên dành cho các đối tác phân phối.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Xoài sấy dẻo ít đường cao cấp có thể cắt theo kích thước phù hợp, lý tưởng làm topping cao cấp cho kem, bánh ngọt và bánh quy, hoặc làm nguyên liệu giàu dinh dưỡng phối trộn vào ngũ cốc ăn sáng và sữa chua.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Bên cạnh đó, xoài sấy dẻo nhiệt đới còn là nguyên liệu tuyệt vời cho chế biến thực phẩm tiếp theo — phù hợp để phủ sô-cô-la, matcha hoặc khoai môn (ube), làm nhân praline đậm vị hay chế biến thanh trái cây tự nhiên.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA 4 pillars.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            {MANGO_GALLERY_META.slice(1).map((img) => (
              <figure
                key={img.src}
                className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
              >
                <div className="aspect-[4/3]">
                  <WatermarkedImage
                    src={img.src}
                    alt={img.viAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </figure>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Lợi ích của xoài, thành phần chính của xoài sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Xoài không chỉ là loại trái cây nhiệt đới được yêu thích mà còn là trái vàng của thiên nhiên, tràn đầy vị ngọt tự nhiên và sức sống. Giàu vitamin, khoáng chất và chất chống oxy hóa, xoài nuôi dưỡng cơ thể đồng thời đánh thức vị giác. Đặc biệt khi thưởng thức nguyên vị không thêm nhiều đường, xoài giữ trọn hương thơm thuần khiết và giá trị lành mạnh.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cải thiện sức khỏe tiêu hóa và đường ruột
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Xoài là nguồn cung cấp dồi dào cả chất xơ hòa tan và không hòa tan, đóng vai trò bổ trợ trong việc duy trì hệ tiêu hóa khỏe mạnh. Chất xơ hòa tan hỗ trợ hấp thu dưỡng chất và cân bằng cholesterol, trong khi chất xơ không hòa tan giúp thúc đẩy nhu động ruột và ngăn ngừa táo bón, đồng thời nuôi dưỡng hệ vi sinh đường ruột cân bằng.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ kiểm soát cân nặng lành mạnh
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng chất xơ tự nhiên trong xoài giúp điều hòa cảm giác thèm ăn và kéo dài cảm giác no, phù hợp cho chế độ ăn cân bằng. Nhờ tiêu hóa chậm hơn carbohydrate tinh chế, xoài cung cấp năng lượng ổn định và giảm mệt mỏi sau bữa ăn.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường sức sống cho làn da và mái tóc
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Xoài giàu vitamin A, C và E — những chất chống oxy hóa thiết yếu cho quá trình phục hồi da và tổng hợp collagen, giúp bảo vệ da trước stress oxy hóa hằng ngày và hỗ trợ mái tóc chắc khỏe, bóng mượt.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ giảm mức cholesterol
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chất xơ hòa tan trong xoài góp phần giảm cholesterol toàn phần và LDL (“cholesterol xấu”) thông qua cơ chế liên kết và đào thải khỏi cơ thể, hỗ trợ chuyển hóa lipid và sức khỏe tim mạch.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Điều hòa huyết áp
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Xoài giàu kali tự nhiên — khoáng chất thiết yếu giúp cân bằng lượng natri và duy trì huyết áp ổn định, hỗ trợ chức năng tim mạch tối ưu và giảm nguy cơ tăng huyết áp.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about LOW SUGAR SOFT DRIED MANGO
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Our soft dried mango is one of our top 3 global best-sellers and leads our export volume out of Vietnam. Manufactured with a carefully controlled, low-sugar recipe to perfect its chewy texture and enhance shelf-stability, this authentic snack delivers a universally loved flavor profile. It is a proven success in highly demanding markets worldwide, with a strong export footprint spanning the EU, USA, Israel, South Korea, Thailand, and the Philippines.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide bulk wholesale and custom private label OEM solutions tailored to your business needs. We also offer retail-ready bags of premium dried mango under our Le Trung Thien brand for distribution partners.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Our premium low-sugar dried mango can be cut into suitable sizes, making it ideal as premium toppings for ice cream, pastries, and biscuits, or as nutrient-rich ingredients blended into breakfast cereals and yogurt.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Furthermore, our tropical dried mango serves as an excellent ingredient for further food processing. It is perfect for coating or enrobing with chocolate, matcha, or ube, utilizing as a flavorful praline filling, or crafting into all-natural fruit bars.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA 4 pillars.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {MANGO_GALLERY_META.slice(1).map((img) => (
            <figure
              key={img.src}
              className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
            >
              <div className="aspect-[4/3]">
                <WatermarkedImage
                  src={img.src}
                  alt={img.enAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </figure>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Benefits of mango, main ingredient of soft dried mango
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Mango is more than just a tropical favorite, it&rsquo;s nature&rsquo;s golden fruit, bursting with natural sweetness and vitality. Packed with vitamins, minerals, and antioxidants, it nourishes the body while delighting the senses. Especially when enjoyed unsweetened, mango reveals its pure flavor and wholesome goodness, offering a perfect balance between indulgence and nourishment.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Improve Digestive and Gut Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Mangoes are an excellent source of both soluble and insoluble fiber, which play complementary roles in maintaining a healthy digestive system. Soluble fiber supports nutrient absorption and balances cholesterol levels, while insoluble fiber adds bulk to stool and helps prevent constipation. These fibers also nourish beneficial gut bacteria, helping maintain a balanced and resilient microbiome.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Healthy Weight Management
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The natural fiber content in mangoes helps regulate appetite and prolong satiety, making them a satisfying choice for those maintaining a balanced diet. Because mangoes digest more slowly than processed carbohydrates, they provide steady energy and reduce post-meal fatigue. Enjoyed in moderation, they can contribute to healthy weight management without compromising flavor or nutrition.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Skin and Hair Vitality
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Mangoes are abundant in vitamins A, C, and E which are powerful antioxidants essential for skin repair and collagen formation. These nutrients protect the skin from daily oxidative stress and environmental damage while supporting strong, shiny hair. Unlike supplements, consuming these vitamins naturally through mangoes ensures better absorption and safety, delivering a radiant and youthful glow from within.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Help Lower Cholesterol Levels
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The soluble fiber in mangoes contributes to lowering total and LDL (&ldquo;bad&rdquo;) cholesterol by binding with cholesterol molecules and aiding their elimination from the body. Although the fiber content is moderate compared with whole grains, regular consumption still supports healthy lipid metabolism and cardiovascular health.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Regulate Blood Pressure
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Mangoes are naturally rich in potassium, an essential mineral that balances sodium levels and supports normal blood pressure. Including potassium-rich fruits like mangoes in your diet helps maintain optimal cardiovascular function and reduce the risk of hypertension. However, individuals with kidney conditions should moderate their intake according to medical advice.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedPineappleFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (2,5 kg &times; 8 túi PE; 5 kg &times; 4 túi PE).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Chúng tôi với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {PINEAPPLE_GALLERY_META.slice(1).map((img) => (
              <figure
                key={img.src}
                className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
              >
                <div className="aspect-[4/3]">
                  <WatermarkedImage
                    src={img.src}
                    alt={img.viAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </figure>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Lợi ích của thơm (dứa), thành phần chính của thơm sấy dẻo ít đường
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Thơm (dứa) là một trong những loại trái cây nhiệt đới tiêu biểu được yêu thích nhờ hương vị rực rỡ và lợi ích sức khỏe vượt trội. Giàu vitamin C, mangan và bromelain tự nhiên — một loại enzyme đặc trưng chỉ có ở thơm — giúp hỗ trợ phục hồi mô, hỗ trợ tiêu hóa, giảm viêm và tăng cường sức sống toàn diện.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Thúc đẩy phục hồi và tái tạo mô
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Thơm là loại trái cây duy nhất được biết đến chứa bromelain — enzyme hỗ trợ làm lành mô và tái tạo da. Bromelain giúp cơ thể giảm sưng và khó chịu sau chấn thương hoặc phẫu thuật nhờ thúc đẩy các hợp chất kháng viêm, đồng thời hỗ trợ phục hồi cơ bắp nhanh hơn sau tập luyện.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm viêm tự nhiên
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Enzyme bromelain trong thơm mang đặc tính kháng viêm tự nhiên giúp bảo vệ cơ thể khỏi tình trạng viêm mạn tính — yếu tố liên quan đến viêm khớp và sức khỏe tim mạch, góp phần nâng cao thể trạng bền vững.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Sự kết hợp giữa chất xơ thực phẩm và bromelain trong thơm giúp thúc đẩy tiêu hóa khỏe mạnh. Chất xơ hỗ trợ nhu động ruột đều đặn, trong khi bromelain hỗ trợ phân giải protein giúp cơ thể hấp thu dưỡng chất tốt hơn.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm cảm giác khó chịu ở khớp
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Nhờ tác dụng kháng viêm tự nhiên, bromelain có thể giúp giảm cứng và đau khớp liên quan đến thoái hóa khớp, hỗ trợ duy trì sự linh hoạt của khớp.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ kiểm soát cân nặng lành mạnh
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Ít calo và giàu chất xơ, thơm mang lại vị ngọt tự nhiên giúp thỏa mãn cơn thèm ngọt đồng thời hỗ trợ kiểm soát cảm giác thèm ăn trong chế độ ăn cân bằng.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường phục hồi sau vận động
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Vận động cường độ cao có thể gây đau nhức cơ tạm thời. Bromelain và chất chống oxy hóa trong thơm giúp làm dịu cơ bắp, giảm viêm và rút ngắn thời gian phục hồi.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching, and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {PINEAPPLE_GALLERY_META.slice(1).map((img) => (
            <figure
              key={img.src}
              className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
            >
              <div className="aspect-[4/3]">
                <WatermarkedImage
                  src={img.src}
                  alt={img.enAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </figure>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Benefits of pineapple, main ingredient of soft dried pineapple less sugar
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Pineapple is one of the most iconic tropical fruits cherished for its vibrant flavor and remarkable health benefits. Naturally rich in vitamin C, manganese, and bromelain &mdash; an enzyme unique to pineapple &mdash; it supports tissue repair, aids digestion, reduces inflammation, and promotes overall recovery and vitality.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Promote Tissue Repair and Recovery
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Pineapple is the only fruit known to contain bromelain, an enzyme that supports tissue healing and skin regeneration. Bromelain helps the body reduce swelling and discomfort after injuries or surgery by promoting anti-inflammatory compounds. Regular consumption can also support faster muscle recovery after exercise.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Reduce Inflammation
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Bromelain in pineapple has natural anti-inflammatory properties that help protect the body from chronic inflammation, a factor linked to arthritis, cardiovascular disease, and certain cancers. Including pineapple in a fruit-rich diet contributes to long-term wellness.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Aid Digestion
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The combination of dietary fiber and bromelain in pineapple helps promote healthy digestion. Fiber supports regular bowel movements, while bromelain assists in breaking down proteins for better nutrient absorption.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Relieve Joint Discomfort
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Due to its anti-inflammatory action, bromelain may help alleviate joint stiffness and pain associated with osteoarthritis. Adding pineapple to the diet provides a natural source of relief for maintaining joint flexibility.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Healthy Weight Management
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Low in calories and rich in fiber, pineapple offers natural sweetness that satisfies cravings while helping control appetite. Preliminary studies suggest bromelain may influence fat metabolism, making pineapple a refreshing choice for balanced diets.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Post-Workout Recovery
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Intense physical activity can cause temporary inflammation and soreness. The bromelain and antioxidants in pineapple help soothe muscles, reduce inflammation, and support quicker recovery, making it an excellent ingredient for smoothies or post-workout snacks.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedPassionFruitFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ:</strong> Linh hoạt tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES&hellip;).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA 4 pillars.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {PASSION_GALLERY_META.slice(1).map((img) => (
              <figure
                key={img.src}
                className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
              >
                <div className="aspect-[4/3]">
                  <WatermarkedImage
                    src={img.src}
                    alt={img.viAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </figure>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Thông điệp
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Liên hệ
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Liên hệ với chúng tôi để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Lợi ích của chanh dây
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chanh dây nổi tiếng với hàm lượng dưỡng chất phong phú. Theo nhiều nghiên cứu công bố trên thế giới, chanh dây giàu chất xơ, vitamin và chất chống oxy hóa tự nhiên, là một trong những loại trái cây nhiệt đới giàu dinh dưỡng nhất — hỗ trợ tiêu hóa, tăng cường đề kháng cũng như chăm sóc làn da, đôi mắt và xương khớp.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tiêu hóa và hệ miễn dịch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chất xơ thực phẩm trong chanh dây giúp hệ tiêu hóa hoạt động khỏe mạnh và ngăn ngừa táo bón nhờ điều hòa nhu động ruột. Hàm lượng vitamin C cao góp phần tăng cường hệ miễn dịch, giúp cơ thể phục hồi nhanh hơn khi cảm lạnh thông thường.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Bảo vệ thị lực, làn da và gan
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu vitamin A, beta-carotene và flavonoid, chanh dây giúp duy trì thị lực tốt và bảo vệ tế bào mắt khỏi tổn thương oxy hóa. Các hợp chất này cùng chất chống oxy hóa còn hỗ trợ làn da khỏe đẹp và chức năng gan cân bằng.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tạo máu và chắc khỏe xương
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chanh dây cung cấp sắt cùng các khoáng chất thiết yếu như canxi và magie — những dưỡng chất quan trọng cho quá trình tạo máu và duy trì mật độ xương chắc khỏe.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tác dụng kháng viêm và bảo vệ tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu polyphenol, anthocyanin và flavonoid, chanh dây thể hiện đặc tính kháng viêm tự nhiên, góp phần hỗ trợ giảm nhẹ triệu chứng hen suyễn, thoái hóa khớp, tăng huyết áp và bảo vệ sức khỏe tim mạch.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">MOQ:</strong> Flexible according to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES&hellip;).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA 4 pillars.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {PASSION_GALLERY_META.slice(1).map((img) => (
            <figure
              key={img.src}
              className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
            >
              <div className="aspect-[4/3]">
                <WatermarkedImage
                  src={img.src}
                  alt={img.enAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </figure>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Message
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion to serve, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Contact
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Contact us for quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Benefits of Passion Fruit
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Passion fruit is very well known for its nutrients. According to many public studies worldwide, it is naturally rich in fiber, vitamins, and antioxidants, making it one of the most nutritious tropical fruits. It supports the body in many ways, from improving digestion to strengthening immunity and maintaining healthy skin, eyes, and bones.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Digestion and Immunity
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The dietary fiber in passion fruit promotes a healthy digestive system and helps prevent constipation by regulating bowel movement. Its high vitamin C content enhances the immune system, helping the body recover faster from colds and minor illnesses.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Protects Eyes, Skin, and Liver Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Packed with vitamin A, beta-carotene, and flavonoids, passion fruit helps maintain good vision and protect eye cells from oxidative damage. These compounds, together with antioxidants, contribute to healthy skin and liver function, keeping the body youthful and balanced.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Blood and Bone Strength
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Passion fruit provides iron and essential minerals such as calcium and magnesium, which are vital for blood formation and bone strength. This helps reduce the risk of anemia and maintains strong, resilient bones.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Anti-inflammatory and Heart-Protective Effects
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Rich in polyphenols, anthocyanins, and flavonoids, passion fruit exhibits natural anti-inflammatory properties. Studies have shown that these bioactive compounds may help relieve symptoms of asthma, osteoarthritis, and hypertension, while supporting cardiovascular health.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedPinkGuavaFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Lợi ích của ổi hồng, thành phần chính của ổi hồng sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Ổi hồng là loại trái cây nhiệt đới giàu sức sống được yêu thích nhờ vị ngọt tự nhiên và giá trị dinh dưỡng vượt trội. Giàu vitamin C, chất xơ, kali cùng các chất chống oxy hóa mạnh mẽ như lycopene và beta-carotene, ổi hồng hỗ trợ sức khỏe tim mạch, tăng cường miễn dịch, chăm sóc làn da rạng rỡ và nâng cao thể trạng toàn diện.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Ổi hồng là nguồn cung cấp tuyệt vời chất xơ thực phẩm, đặc biệt là chất xơ không hòa tan và pectin, giúp giảm tổng lượng cholesterol và cholesterol LDL (“cholesterol xấu”). Việc sử dụng thường xuyên giúp lưu thông máu khỏe mạnh và giảm nguy cơ bệnh tim mạch.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường hệ miễn dịch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Sở hữu một trong những nồng độ vitamin C tự nhiên cao nhất trong các loại trái cây nhiệt đới, ổi hồng giúp củng cố hàng rào miễn dịch của cơ thể và thúc đẩy quá trình phục hồi mô tổn thương, đồng thời hỗ trợ tổng hợp collagen cho làn da khỏe mạnh.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Bảo vệ làn da và làm chậm lão hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Ổi hồng chứa hàm lượng đáng kể lycopene và beta-carotene — những chất chống oxy hóa mạnh mẽ giúp trung hòa gốc tự do, hạn chế tổn thương oxy hóa, giữ làn da tươi trẻ và hỗ trợ giảm thiểu các dấu hiệu lão hóa sớm.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ kiểm soát cân nặng
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu chất xơ và nước tự nhiên, ổi hồng giúp tạo cảm giác no lâu và điều hòa cảm giác thèm ăn. Vị ngọt nhẹ cùng hương thơm thanh mát khiến ổi hồng sấy dẻo trở thành món ăn vặt lành mạnh cho chế độ ăn cân bằng.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Điều hòa huyết áp
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Lượng kali trong ổi hồng giúp cân bằng natri, hỗ trợ nhịp tim ổn định và chức năng cơ bình thường, góp phần duy trì huyết áp ổn định và sức khỏe tim mạch bền vững.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ:</strong> Linh hoạt tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì - in ấn - nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Thông điệp
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Liên hệ
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Liên hệ với chúng tôi để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Benefits of pink guava, main ingredient of soft dried pink guava
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Pink guava is a vibrant tropical fruit prized for its naturally sweet flavor and exceptional nutritional value. Rich in vitamin C, fiber, potassium, and powerful antioxidants such as lycopene and beta-carotene, it supports heart health, strengthens immunity, promotes glowing skin, and contributes to overall wellbeing.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Heart Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Pink guava is an excellent source of dietary fiber, particularly insoluble fiber and pectin, which help reduce total cholesterol and LDL (&ldquo;bad&rdquo;) cholesterol levels. Regular consumption supports healthy circulation and may help lower the risk of cardiovascular disease.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Strengthen Immunity
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              With one of the highest natural concentrations of vitamin C among tropical fruits, pink guava helps boost the body&rsquo;s immune defenses and promotes faster wound healing. This antioxidant vitamin also supports collagen synthesis, contributing to healthy skin and tissue repair.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Protect Skin and Delay Aging
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Pink guava contains significant amounts of lycopene and beta-carotene, potent antioxidants that neutralize free radicals and help prevent oxidative damage. These compounds help maintain youthful skin, protect against UV-related damage, and reduce visible signs of aging.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Weight Management
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Naturally rich in fiber and water, pink guava provides lasting fullness and helps regulate appetite. Its light sweetness and refreshing flavor make it an ideal healthy snack option for those maintaining a balanced diet and managing body weight.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Regulate Blood Pressure
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The potassium in pink guava helps balance sodium levels, support heart rhythm, and promote normal muscle function. Studies suggest that guava consumption may contribute to lower blood pressure and improved cardiovascular stability.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">MOQ:</strong> Flexible according to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging - printing - sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Message
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Contact
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Contact us for quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function SoftDriedWhiteGuavaFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            1. Siêu trái cây giàu Vitamin C đỉnh cao, cô đặc tự nhiên
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Ổi trắng sấy dẻo cao cấp sở hữu hàm lượng Vitamin C vượt trội hàng đầu (cao hơn hẳn cam và chanh). Loại trái cây nhiệt đới này mang dấu ấn hương vị độc đáo với nét chua thanh dịu nhẹ chuyển dần sang hậu ngọt đặc trưng sau khi sấy cô đặc, tạo nên trải nghiệm mới lạ đầy cuốn hút tại thị trường EU và Mỹ.
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Hàm lượng Vitamin C vượt trội:</strong> Cao hơn hẳn cam và chanh, góp phần tăng cường sức đề kháng và bổ sung chất chống oxy hóa tự nhiên.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hương vị đặc trưng:</strong> Vị chua thanh dịu nhẹ kết hợp cùng hậu ngọt đặc trưng đậm đà sau quá trình sấy cô đặc.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hương vị mới lạ trên thị trường:</strong> Dòng sản phẩm độc đáo mang đến trải nghiệm vị giác tươi mới, thu hút sự quan tâm lớn tại thị trường châu Âu và Mỹ.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Nguồn nguyên liệu ổi trắng Việt Nam tuyển chọn
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Ổi trắng tươi được thu hoạch từ các vùng chuyên canh đạt chuẩn tại Việt Nam, tuyển chọn những trái chín vừa độ, thịt giòn dày để xử lý và sấy nhiệt độ thấp, giữ trọn độ dẻo mềm dễ ăn cùng hương thơm tự nhiên thuần khiết.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói &amp; Chứng nhận quốc tế
          </h2>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng (hỗ trợ OEM/ODM) và thiết kế nhãn đa ngôn ngữ.
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">Chứng nhận:</strong> BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
            </li>
            <li>
              <strong className="text-[#1A261B]">Vận chuyển:</strong> Hỗ trợ xuất khẩu và vận chuyển toàn cầu.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Thông điệp
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          1. The Ultimate Vitamin C Superfruit, Naturally Concentrated
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Premium dried white guava offers a Vitamin C content that tops the charts (far exceeding oranges and lemons). This tropical fruit features a unique flavor profile with a subtle tartness followed by a characteristic sweet aftertaste once concentrated through drying. This exotic fruit offers a refreshing novelty that is bound to spark curiosity in the EU and US markets.
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Top-tier Vitamin C content:</strong> Far surpassing oranges and lemons.
          </li>
          <li>
            <strong className="text-[#1A261B]">Distinctive flavor profile:</strong> A subtle tartness with a signature sweet aftertaste once dried and concentrated.
          </li>
          <li>
            <strong className="text-[#1A261B]">Market novelty:</strong> An exciting new flavor that sparks high curiosity in the EU and US markets.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Selected Vietnamese White Guava Orchards
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Harvested from dedicated guava growing regions in Vietnam with protective fruit bagging, fresh white-fleshed guavas are carefully selected and processed through low-temperature dehydration to lock in soft chewiness, gentle aroma, and concentrated tropical nutrition.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package &amp; Certifications
        </h2>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand with multilingual labels (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Certifications:</strong> BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </li>
          <li>
            <strong className="text-[#1A261B]">Shipping Information:</strong> Worldwide shipping available.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Message
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
      </section>
    </div>
  );
}

function SoftDriedOrangeFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Lợi ích của cam Navel, thành phần chính của cam sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Cam Navel được đánh giá cao nhờ hương vị tươi sáng và cân bằng dinh dưỡng vượt trội. Giàu vitamin C, chất xơ, folate, kali và flavonoid tự nhiên, cam Navel góp phần tăng cường hệ miễn dịch, bảo vệ tim mạch, hỗ trợ tiêu hóa và nâng cao sức sống toàn diện.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường hệ miễn dịch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Cam Navel cung cấp gần 100% nhu cầu vitamin C hằng ngày — dưỡng chất thiết yếu hỗ trợ hệ miễn dịch và giúp cơ thể tổng hợp collagen. Vitamin C đồng thời hoạt động như chất chống oxy hóa mạnh mẽ, bảo vệ tế bào trước gốc tự do và tăng cường khả năng đề kháng tự nhiên của cơ thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Sự kết hợp giữa chất xơ hòa tan, kali và flavonoid mang lại lợi ích thiết thực cho hệ tim mạch. Chất xơ giúp giảm cholesterol LDL (“cholesterol xấu”), trong khi kali hỗ trợ duy trì huyết áp ổn định. Các hợp chất chống oxy hóa như hesperidin góp phần cải thiện chức năng mạch máu và tuần hoàn, bảo vệ tim mạch trước stress oxy hóa.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Mỗi trái cam cung cấp nguồn chất xơ thực phẩm dồi dào giúp điều hòa tiêu hóa và cân bằng đường ruột. Chất xơ thúc đẩy nhu động ruột trơn tru, hạn chế táo bón và đóng vai trò như prebiotic nuôi dưỡng lợi khuẩn đường ruột.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Nâng cao sức khỏe làn da
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Vitamin C đóng vai trò trung tâm trong quá trình tổng hợp collagen, duy trì độ đàn hồi và săn chắc của làn da. Đặc tính chống oxy hóa của vitamin C còn giúp bảo vệ da trước tác động tia UV và dấu hiệu lão hóa sớm, giữ làn da khỏe mạnh, rạng rỡ.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ phòng ngừa sỏi thận
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Acid citric và hợp chất citrate tự nhiên trong cam Navel giúp tăng nồng độ citrate trong nước tiểu, qua đó giảm nguy cơ hình thành sỏi canxi ở thận. Bổ sung cam đều đặn trong chế độ ăn góp phần duy trì sức khỏe thận và cân bằng nước cho cơ thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm viêm và stress oxy hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Cam Navel chứa hơn sáu mươi loại flavonoid, bao gồm hesperidin và naringenin, giúp trung hòa gốc tự do và giảm phản ứng viêm. Các chất chống oxy hóa này hỗ trợ sức khỏe lâu dài và góp phần giảm nguy cơ các bệnh lý mạn tính về tim mạch.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (2,5 kg &times; 8 túi PE; 5 kg &times; 4 túi PE).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Thông tin nổi bật về sản phẩm
          </h2>
          <div className="space-y-5">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Chế biến từ cam Navel tươi nhập khẩu
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Khác biệt với các dòng cam sấy thông thường, sản phẩm được chế biến chọn lọc từ nguồn cam Navel tươi nhập khẩu cao cấp. Sự tuyển chọn kỹ lưỡng này đảm bảo từng lát cam tròn đều đẹp mắt, vỏ thơm tinh dầu và đạt tiêu chuẩn khắt khe quốc tế.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Sắc cam rực rỡ &amp; sức hút thị giác tự nhiên
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Cam là loại quả quen thuộc được yêu thích trên toàn cầu. Sắc cam rực rỡ tự nhiên lưu giữ trọn vẹn sau quá trình sấy nhiệt độ thấp mang lại cảm nhận tức thì về sự tươi ngon, giàu vitamin C và chất lượng cao cấp trên kệ bán lẻ.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hương vị cô đặc &amp; dưỡng chất dồi dào trong từng lát cam
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Nhờ công nghệ sấy tiên tiến, lượng ẩm dư thừa được tách bỏ nhẹ nhàng trong khi hương vị chua ngọt hài hòa của trái cam chín cùng các hoạt chất sinh học thiết yếu được cô đặc trọn vẹn trong từng lát cắt.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Trải nghiệm nguyên lát với 100% vỏ ăn được
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Quy trình xử lý tinh tế giúp loại bỏ hoàn toàn vị đắng khó chịu ở phần vỏ cam mà vẫn giữ được độ dẻo mềm dễ chịu. Người dùng có thể thưởng thức trọn vẹn cả lát cam một cách an toàn, tối ưu cả hương vị lẫn chất xơ tự nhiên.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Ứng dụng ẩm thực đa dạng (bánh kẹo &amp; pha chế cao cấp)
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Những lát cam cắt khoanh tròn đẹp mắt rất được các nghệ nhân làm sô-cô-la và đầu bếp bánh ngọt săn đón. Kết cấu lát cam lý tưởng để nhúng phủ sô-cô-la đen đậm vị, trang trí bánh cao cấp hoặc kết hợp cùng trà và cocktail thủ công.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Benefits of Navel orange, main ingredient of soft dried orange
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Navel oranges are highly valued for their bright flavor and exceptional nutritional balance. They are naturally rich in vitamin C, fiber, folate, potassium, and flavonoids, which together promote immune health, heart function, digestion, and overall vitality.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Strengthen the Immune System
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Navel oranges provide nearly 100% of the daily requirement for vitamin C, a vital nutrient that supports the immune system and helps the body produce collagen. Vitamin C also acts as a potent antioxidant, protecting cells from free radical damage and enhancing the body&rsquo;s natural defense against infections.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Heart Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The combination of soluble fiber, potassium, and flavonoids contributes to a healthy cardiovascular system. Fiber helps lower LDL (&ldquo;bad&rdquo;) cholesterol, while potassium assists in maintaining normal blood pressure. Antioxidant compounds such as hesperidin improve blood vessel function and circulation, helping protect the heart from oxidative stress.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Aid Digestion
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Each orange provides a good source of dietary fiber that supports digestive regularity and gut balance. Fiber promotes smooth bowel movements, prevents constipation, and acts as a prebiotic that nourishes beneficial bacteria in the intestines.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Skin Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Vitamin C plays a central role in collagen synthesis, maintaining the skin&rsquo;s elasticity and firmness. Its antioxidant properties help protect the skin from UV exposure and premature aging, promoting a healthy, radiant appearance.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Help Prevent Kidney Stones
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The citric acid and natural citrate compounds in navel oranges increase urinary citrate levels, reducing the likelihood of calcium-based kidney stone formation. Including oranges regularly in the diet can help maintain kidney health and hydration.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Reduce Inflammation and Oxidative Stress
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Navel oranges contain over sixty types of flavonoids, including hesperidin and naringenin, which help neutralize free radicals and reduce inflammation. These antioxidants support long-term wellness and help lower the risk of chronic diseases such as cardiovascular disorders and certain cancers.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Good to know about this product
        </h2>
        <div className="space-y-5">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Processed from Fresh Imported Navel Oranges:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Unlike standard citrus snacks, our product is made exclusively from premium, imported fresh Navel oranges. This selective sourcing guarantees beautiful, symmetrical slices with a rich, aromatic rind that meets strict global standards.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Subconscious Consumer Attraction &amp; Vibrant Color:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Oranges are a universally beloved and familiar fruit. The natural, radiant orange hue retained after our low-temperature drying process acts as a subconscious trigger, instantly signaling freshness, high vitamin C content, and appetizing premium quality on retail shelves.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Concentrated Flavor and Rich Nutrients in Every Slice:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Through our advanced dehydration process, the excess moisture is removed while heavily concentrating the bold, tangy-sweet tropical citrus flavor and essential bioactive nutrients inside every single slice.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              A Whole-Slice Experience with 100% Edible Peel:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              We have mastered the art of processing the fruit to completely eliminate any unpleasant bitterness from the rind while keeping it tender. Consumers can now enjoy the entire slice safely and delightfully, maximizing both flavor and dietary fiber.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Infinite Culinary Versatility (Gourmet &amp; Confectionery Art):
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              These stunning, cross-cut orange slices are highly sought after by chocolatiers and pastry chefs. They are perfectly structured for dipping in rich dark chocolate, decorating high-end cakes, or garnishing artisanal teas and cocktails.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedPapayaFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (2,5 kg &times; 8 túi PE; 5 kg &times; 4 túi PE).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Chúng tôi với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {PAPAYA_GALLERY_META.slice(1).map((img) => (
              <figure
                key={img.src}
                className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
              >
                <div className="aspect-[4/3]">
                  <WatermarkedImage
                    src={img.src}
                    alt={img.viAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </figure>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Lợi ích của đu đủ, thành phần chính của đu đủ sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Đu đủ giữ một vị trí đặc biệt đa dạng trong văn hóa ẩm thực và y học thảo mộc truyền thống của người Việt. Lá đu đủ có thể hãm làm trà, trong khi hoa đu đủ đực thường được ngâm mật ong để làm dịu cổ họng. Đu đủ xanh thường được dùng nấu canh rau củ — đặc biệt khi hầm cùng xương giúp tăng cường nguồn sữa cho phụ nữ sau sinh. Khi vừa chín tới, đu đủ được làm món ngâm ăn kèm nhiều món ăn, còn đu đủ chín cây được thưởng thức tươi như món tráng miệng thanh mát hỗ trợ tiêu hóa. Ngay cả hạt đu đủ cũng được tận dụng trong các bài ngâm thảo mộc truyền thống dành cho người cao tuổi.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Đu đủ là loại trái cây nhiệt đới được ưa chuộng nhờ vị ngọt dịu và nguồn dưỡng chất thiết yếu dồi dào. Giàu tự nhiên vitamin A, vitamin C, kali, lycopene và enzyme papain, đu đủ hỗ trợ thị lực, tiêu hóa, chức năng tim mạch và nâng cao sức sống toàn diện.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ thị lực khỏe mạnh
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Đu đủ giàu carotenoid, bao gồm beta-carotene mà cơ thể chuyển hóa thành vitamin A — dưỡng chất thiết yếu để duy trì thị lực tốt. Sử dụng đu đủ đều đặn giúp bảo vệ đôi mắt khỏi tổn thương oxy hóa và hỗ trợ thị lực sáng khỏe.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường miễn dịch và phòng ngừa bệnh tật
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Một khẩu phần đu đủ cung cấp hơn 100% nhu cầu vitamin C hằng ngày, giúp củng cố hệ miễn dịch, thúc đẩy sản sinh collagen và hỗ trợ làm lành vết thương nhanh hơn. Sự kết hợp giữa vitamin C, lycopene và các dưỡng chất thực vật góp phần bảo vệ tế bào toàn diện và hỗ trợ giảm nguy cơ các bệnh lý mạn tính.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm phản ứng viêm
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Đu đủ chứa papain, một loại enzyme tự nhiên giúp giảm stress oxy hóa và phản ứng viêm. Các chất chống oxy hóa trong đu đủ hỗ trợ bảo vệ tế bào khỏi gốc tự do, giảm nguy cơ viêm mạn tính và duy trì sức khỏe dài lâu.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cân bằng hệ tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Enzyme papain và chất xơ thực phẩm trong đu đủ hỗ trợ tiêu hóa và nuôi dưỡng môi trường đường ruột khỏe mạnh. Các hợp chất này giúp phân giải protein, cải thiện hấp thu dưỡng chất và điều hòa nhu động ruột hiệu quả.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Nhờ hàm lượng kali, vitamin C và lycopene, đu đủ góp phần bảo vệ sức khỏe tim mạch. Kali giúp điều hòa huyết áp và tuần hoàn máu, trong khi lycopene và chất chống oxy hóa bảo vệ tế bào khỏi stress oxy hóa, duy trì mức cholesterol ổn định.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ ổn định đường huyết
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chất xơ tự nhiên và các hợp chất thực vật trong đu đủ có thể góp phần ổn định đường huyết bằng cách làm chậm quá trình hấp thu glucose, giúp đu đủ trở thành lựa chọn phù hợp trong chế độ ăn cân bằng năng lượng và chuyển hóa.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching, and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {PAPAYA_GALLERY_META.slice(1).map((img) => (
            <figure
              key={img.src}
              className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
            >
              <div className="aspect-[4/3]">
                <WatermarkedImage
                  src={img.src}
                  alt={img.enAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </figure>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Benefits of papaya, main ingredient of soft dried papaya
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Papaya holds a versatile place in Vietnamese culinary culture and natural herbal traditions. Its leaves can be brewed into tea, while the male papaya flowers are often infused with honey to soothe sore throats. Green, unripe papaya is commonly used in vegetable soups&mdash;especially when slow-cooked with bone broth to help boost milk supply for nursing mothers. When just starting to ripen, the fruit is pickled to serve alongside various dishes, whereas fully ripe papayas are enjoyed fresh as a refreshing treat that aids digestion. Even the seeds are utilized, often becoming an ingredient in traditional herbal wine infusions for the elderly.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Papaya is a tropical fruit cherished for its gentle sweetness and rich supply of essential nutrients. Naturally high in vitamin A, vitamin C, potassium, lycopene, and papain, papaya supports eye health, digestion, heart function, and overall vitality.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Healthy Vision
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Papaya is rich in carotenoids, including beta-carotene, which the body converts into vitamin A &mdash; an essential nutrient for maintaining good vision. Regular consumption of papaya helps protect the eyes from oxidative damage and supports clear, healthy eyesight.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Strengthen Immunity and Fight Disease
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              A single serving of papaya provides more than the daily requirement of vitamin C, which helps strengthen the immune system, promote collagen production, and accelerate wound healing. The combination of vitamin C, lycopene, and other phytonutrients contributes to overall cell protection and may help lower the risk of certain chronic diseases.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Reduce Inflammation
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Papaya contains papain, a natural enzyme that helps reduce oxidative stress and inflammation. Its antioxidants help protect cells from free radical damage, lowering the risk of chronic inflammatory conditions and supporting long-term health.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Promote Digestive Balance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Papain and dietary fiber in papaya aid digestion and support a healthy gut environment. These compounds help break down proteins, improve nutrient absorption, and promote regularity, contributing to an overall balanced digestive system.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Heart Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              With its potassium, vitamin C, and lycopene content, papaya supports cardiovascular wellbeing. Potassium helps regulate blood pressure and circulation, while lycopene and antioxidants protect against oxidative stress, helping maintain healthy cholesterol levels and a strong heart.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Help Regulate Blood Sugar
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Papaya&rsquo;s natural fiber and phytonutrient content may help stabilize blood sugar by slowing glucose absorption. While more research is needed, papaya can be part of a balanced diet for maintaining healthy energy and metabolism.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedJackfruitFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {JACKFRUIT_GALLERY_META.slice(1).map((img) => (
              <figure
                key={img.src}
                className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
              >
                <div className="aspect-[4/3]">
                  <WatermarkedImage
                    src={img.src}
                    alt={img.viAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </figure>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Lợi ích của mít, thành phần chính của mít sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mít là loại trái cây nhiệt đới đặc trưng được yêu thích nhờ vị ngọt thanh dễ chịu, hương thơm nồng nàn và thành phần dinh dưỡng ấn tượng. Mít cung cấp vitamin C, kali, chất xơ cùng nhiều chất chống oxy hóa góp phần hỗ trợ sức khỏe tim mạch, cân bằng đường huyết và nâng cao thể trạng toàn diện.
          </p>

          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Sự kết hợp giữa kali, chất xơ và chất chống oxy hóa trong mít giúp duy trì hệ tim mạch khỏe mạnh. Kali hỗ trợ điều hòa huyết áp bằng cách cân bằng lượng natri, trong khi chất xơ thực phẩm giúp giảm cholesterol LDL, góp phần cải thiện tuần hoàn máu và giảm nguy cơ bệnh tim mạch.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm tình trạng viêm
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Mít giàu vitamin C tự nhiên, flavonoid và lignan &mdash; những hợp chất thực vật nổi bật với đặc tính kháng viêm và chống oxy hóa. Các dưỡng chất này bảo vệ tế bào khỏi stress oxy hóa và góp phần hạn chế phản ứng viêm mạn tính.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ điều hòa đường huyết
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Mít có chỉ số đường huyết tương đối hợp lý nhờ hàm lượng chất xơ giúp giải phóng đường vào máu chậm hơn, hỗ trợ duy trì mức glucose ổn định và nguồn năng lượng bền bỉ trong chế độ ăn cân bằng.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Thúc đẩy sức khỏe làn da và phục hồi mô
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng vitamin C và chất chống oxy hóa tự nhiên trong mít hỗ trợ tổng hợp collagen và tái tạo mô, góp phần bảo vệ làn da khỏe mạnh và hỗ trợ quá trình phục hồi tự nhiên của cơ thể.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching, and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {JACKFRUIT_GALLERY_META.slice(1).map((img) => (
            <figure
              key={img.src}
              className="rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]"
            >
              <div className="aspect-[4/3]">
                <WatermarkedImage
                  src={img.src}
                  alt={img.enAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </figure>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Benefits of jackfruit, main ingredient of soft dried jackfruit
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Jackfruit is a unique tropical fruit valued for its pleasant sweetness, rich aroma, and impressive nutrient composition. It contains vitamin C, potassium, fiber, and various antioxidants, all of which contribute to cardiovascular health, balanced blood sugar, and overall wellbeing.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Ability to Support Heart Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The combination of potassium, fiber, and antioxidants in jackfruit supports a healthy cardiovascular system. Potassium helps regulate blood pressure by counteracting the effects of sodium, while dietary fiber assists in lowering LDL cholesterol levels. Together, these nutrients contribute to improved circulation and a reduced risk of heart disease.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Reduce Inflammation
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Jackfruit is naturally rich in vitamin C, flavonoids, and lignans, plant compounds known for their anti-inflammatory and antioxidant properties. These nutrients protect body cells from oxidative stress and help minimize inflammation, supporting the prevention of chronic diseases such as Type 2 diabetes and arthritis.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Potential to Help Regulate Blood Sugar Levels
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Jackfruit has a relatively low glycemic index, meaning it releases sugar slowly into the bloodstream, helping maintain steady glucose levels. Research suggests that compounds found in jackfruit leaves and bark may further support healthy blood sugar regulation, making it a promising fruit for balanced energy management.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Ability to Promote Skin and Wound Healing
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The natural vitamin C and antioxidant content in jackfruit support collagen production and tissue repair, aiding in wound healing and maintaining skin health. Its traditional use for antimicrobial and antifungal purposes also reflects its potential to protect the skin and promote natural recovery.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedPomeloPeelFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Lợi ích của vỏ bưởi
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Vỏ bưởi &mdash; lớp vỏ dày bên ngoài của quả bưởi &mdash; đã được nghiên cứu rộng rãi về tiềm năng dinh dưỡng và công dụng hỗ trợ sức khỏe. Các nghiên cứu cho thấy đây là nguồn dồi dào pectin, chất xơ thực phẩm, vitamin C cùng nhiều hợp chất sinh học mang lại lợi ích sức khỏe vượt trội, trở thành lựa chọn lý tưởng cho món ăn vặt lành mạnh và món quà nhiệt đới tinh tế.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ kiểm soát lipid máu và cân nặng
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Các hợp chất polyphenol có hoạt tính sinh học trong vỏ bưởi giúp giảm triglyceride và cholesterol trong máu, góp phần duy trì chuyển hóa lipid lành mạnh và hỗ trợ kiểm soát cân nặng hiệu quả.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Thúc đẩy sức khỏe hệ tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng chất xơ và pectin dồi dào trong vỏ bưởi hỗ trợ hệ tiêu hóa khỏe mạnh nhờ cải thiện hệ vi sinh đường ruột và giảm hấp thu cholesterol cũng như chất béo dư thừa.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Kháng khuẩn và chống oxy hóa bảo vệ tế bào
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Tinh dầu tự nhiên trong vỏ bưởi như limonene, &gamma;-terpinene và pinene sở hữu hoạt tính kháng khuẩn mạnh giúp ức chế vi sinh vật có hại. Bên cạnh đó, lượng chất chống oxy hóa và phytochemical dồi dào giúp bảo vệ tế bào trước stress oxy hóa.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ điều hòa đường huyết
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Các flavonoid đặc hiệu như naringin và naringenin trong vỏ bưởi đã được chứng minh có đặc tính hỗ trợ hạ đường huyết và phòng ngừa rối loạn chuyển hóa, giúp duy trì mức đường huyết ổn định.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 12 kg (4 kg &times; 3 túi PE).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ:</strong> Linh hoạt tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES&hellip;).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Thông điệp
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Liên hệ
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Liên hệ với chúng tôi để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Điểm nổi bật của sản phẩm
          </h2>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Sức hút đối với khẩu vị châu Á và toàn cầu:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Gắn bó sâu sắc với văn hóa ẩm thực Á Đông, vỏ bưởi sấy dẻo là món ăn vặt giàu bản sắc và đang nhanh chóng chinh phục giới yêu thực phẩm lành mạnh tại châu Âu đang tìm kiếm hương vị nhiệt đới mới lạ, minh bạch nguồn gốc.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hiệu ứng &ldquo;Thử là mê&rdquo;:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Dù nhiều thực khách quốc tế ban đầu tò mò không biết vỏ cam chanh có thể ăn được như thế nào, chỉ một miếng nếm thử đầu tiên sẽ xóa tan mọi hoài nghi nhờ sự cân bằng hoàn hảo giữa độ dẻo, vị ngọt dịu và nốt chua thanh.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cảm giác sảng khoái từ tinh dầu nguyên chất:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Khác với các loại trái cây thông thường, vỏ bưởi chứa hàm lượng tinh dầu tự nhiên phong phú. Từng lát mang đến nốt hương the nhẹ đặc trưng, tạo cảm giác tươi mát và êm dịu nơi cổ họng.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Món ăn vặt giàu chất xơ &amp; tốt cho sức khỏe:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Bên cạnh hương vị độc đáo, đây còn là nguồn cung cấp tự nhiên tuyệt vời chất xơ thực phẩm và các chất chống oxy hóa bảo vệ cơ thể.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Benefits of Pomelo Peel
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Pomelo peel, the thick outer layer of the pomelo fruit, has been widely studied for its nutritional and functional potential. Research has shown that it is an abundant source of pectin, dietary fiber, vitamin C, and bioactive compounds that offer remarkable health benefits, making it an ideal choice for a healthful snack and a delightful tropical gift.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Lipid and Weight Control
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The bioactive polyphenolic compounds in pomelo peel help reduce blood triglycerides and cholesterol, contributing to healthy lipid metabolism and better body weight management.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Promotes Digestive Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              High levels of fiber and pectin in the peel support a healthy gastrointestinal system by improving intestinal microflora and reducing the absorption of cholesterol and fats.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Offers Antimicrobial and Antioxidant Protection
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Pomelo peel essential oils such as limonene, &gamma;-terpinene, and pinene exhibit strong antimicrobial effects, helping inhibit harmful microorganisms. Additionally, the peel contains abundant antioxidants and phytochemicals that protect cells from oxidative stress.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Helps Regulate Blood Sugar
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Special flavonoids such as naringin and naringenin have been shown to possess antihyperglycaemic and anti-diabetic properties, supporting balanced blood sugar levels.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 12 kg (4 kg &times; 3 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">MOQ:</strong> Flexible according to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES&hellip;).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Message
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion to serve, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Contact
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Contact us for quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Good to know about this product
        </h2>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              High Appeal for Asian and Global Palates:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Deeply rooted in Asian food culture, this soft dried pomelo peel is a highly captivating snack that is also rapidly gaining traction among European health enthusiasts looking for exotic, clean-label alternatives.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              The &ldquo;Taste-and-Love&rdquo; Phenomenon:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              While many international consumers initially wonder how a citrus rind can be edible, a single bite shatters all skepticism. The perfect balance of chewiness, sweetness, and sub-tart notes makes it an instant favorite right after the very first trial.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Invigorating Sensation from Pure Essential Oils:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Unlike standard fruits, pomelo peel contains a rich concentration of natural essential oils. Every slice delivers a characteristic, mildly zesty pop that leaves a remarkably cooling, fresh, and soothing sensation in the throat.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Fiber-Rich Wellness &amp; Functional Snacking:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Beyond its unique flavor, this healthy snack is an excellent natural source of dietary fiber and protective antioxidants.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedMixFruitsFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Lợi ích của trái cây sấy dẻo Mix
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Sự kết hợp của nhiều loại trái cây nhiệt đới sấy dẻo mang đến nguồn dưỡng chất tự nhiên phong phú trong một món ăn vặt thơm ngon, hỗ trợ chăm sóc sức khỏe toàn diện. Sản phẩm cung cấp cân bằng vitamin, khoáng chất, chất xơ và chất chống oxy hóa giúp cải thiện tiêu hóa, tăng cường miễn dịch và duy trì nguồn năng lượng bền bỉ suốt cả ngày.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe hệ tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chất xơ thực phẩm tự nhiên trong trái cây sấy dẻo giúp hệ tiêu hóa hoạt động trơn tru nhờ điều hòa nhu động ruột và ngăn ngừa táo bón. Chất xơ cũng góp phần duy trì hệ vi sinh đường ruột cân bằng, mang lại sự dễ chịu cho hệ tiêu hóa.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cung cấp chất chống oxy hóa bảo vệ cơ thể
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Trái cây sấy dẻo tổng hợp rất giàu chất chống oxy hóa thực vật như flavonoid và polyphenol. Các hợp chất này giúp trung hòa gốc tự do, giảm stress oxy hóa, hỗ trợ phòng ngừa bệnh mạn tính đồng thời nuôi dưỡng làn da tươi trẻ và sức khỏe tế bào.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường năng lượng và sức sống
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Lượng đường tự nhiên trong trái cây sấy mang đến nguồn năng lượng nhanh và ổn định, rất lý tưởng cho bữa phụ lành mạnh giữa giờ hoặc trước khi vận động. Kết hợp cùng các vi chất thiết yếu, sản phẩm giúp duy trì sự tập trung và sức bền mà không cần phụ thuộc vào đồ ăn vặt công nghiệp.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Lựa chọn ăn vặt tiện lợi và giàu dinh dưỡng
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Với thời hạn bảo quản dài và tính tiện lợi cao khi mang theo, trái cây sấy dẻo mix giúp bạn thưởng thức dinh dưỡng tự nhiên mọi lúc, mọi nơi &mdash; là lựa chọn thay thế trọn vẹn khi không có sẵn trái cây tươi.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Thúc đẩy dinh dưỡng cân bằng
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Mỗi loại quả trong hỗn hợp đóng góp một lợi ích riêng từ vitamin C, chất chống oxy hóa đến kali và chất xơ, tạo nên nguồn dưỡng chất hài hòa. Khi thưởng thức với khẩu phần hợp lý, sản phẩm góp phần duy trì chế độ ăn uống lành mạnh và cân đối.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (2,5 kg &times; 8 túi PE; 5 kg &times; 4 túi PE).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES&hellip;).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
        </section>

        <section className="space-y-3">
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ với chúng tôi:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Benefits of &ldquo;Mix&rdquo; soft dried fruits
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          A mix of soft dried fruit combines the natural goodness of various tropical fruits, offering a delicious and nutrient-rich snack that supports overall wellness. It provides a balance of vitamins, minerals, fiber, and antioxidants, all working together to enhance digestion, boost immunity, and promote sustained energy throughout the day.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Digestive Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The natural dietary fiber found in soft dried fruits promotes healthy digestion by regulating bowel movements and preventing constipation. Fiber also helps maintain a balanced gut microbiome, supporting overall digestive comfort.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Provides Antioxidant Protection
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Mixed dried fruits are rich in plant-based antioxidants such as flavonoids and polyphenols. These compounds help neutralize free radicals, reduce oxidative stress, and may lower the risk of chronic diseases while supporting skin vitality and cellular health.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Boosts Energy and Vitality
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The naturally occurring sugars in dried fruit provide a quick and steady source of energy, making this mix an ideal choice for a healthy snack between meals or before exercise. Combined with essential nutrients, it helps maintain focus and endurance without relying on processed snacks.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Convenient and Wholesome Snack Option
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              With its long shelf life and portability, a mix of soft dried fruit is a convenient way to enjoy natural nutrition anytime, anywhere. It offers a satisfying alternative when fresh fruit is not readily available, delivering flavor, nutrition, and comfort in every bite.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Promotes Balanced Nutrition
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Each fruit in the mix contributes its unique benefits from vitamin C and antioxidants to potassium and fiber, creating a well-rounded source of nourishment. However, because the drying process concentrates natural sugars, enjoying these fruits in moderation ensures a healthy, balanced diet.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package
        </h2>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
      </section>

      <section className="space-y-3">
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function SoftDriedSoursopFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin nổi bật
          </h2>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Siêu trái cây vì sức khỏe:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Được biết đến rộng rãi trên toàn cầu với danh tiếng hỗ trợ phòng chống tế bào gây hại, mãng cầu xiêm sấy dẻo lưu giữ trọn vẹn các dưỡng chất thiết yếu từ trái cây tươi, mang lại món ăn vặt giàu chức năng và đầy mới lạ.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hồ sơ hương vị cuốn hút, tinh tế:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Mãng cầu xiêm sở hữu sự hòa quyện độc đáo giữa nốt hương cam chanh, dâu tây và thơm. Khi được bổ sung vị ngọt dịu nhẹ, độ chua tự nhiên được cân bằng hoàn hảo, tạo nên trải nghiệm hương vị lôi cuốn vượt trội so với các loại trái cây sấy thông thường.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Lựa chọn sang trọng cho danh mục sản phẩm cao cấp:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Được kiểm soát độ ẩm chuẩn xác để đạt độ dẻo mềm tối ưu, sản phẩm là lựa chọn thượng hạng cho kênh bán lẻ cao cấp, thương hiệu đồ ăn vặt chất lượng cao và hộp quà tặng sang trọng.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Sản xuất B2B chuẩn quốc tế &amp; Đóng gói tùy chỉnh:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Sẵn sàng cho thương mại toàn cầu, chúng tôi cung cấp nguồn hàng bán sỉ cao cấp và giải pháp gia công nhãn hàng riêng OEM linh hoạt tại nhà máy đạt chuẩn BRC, ISO 22000, Kosher, Halal, SMETA và FDA.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (2,5 kg &times; 8 túi PE; 5 kg &times; 4 túi PE).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
        </section>

        <section className="space-y-3">
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ với chúng tôi</strong> để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Lợi ích của mãng cầu xiêm, thành phần chính của mãng cầu xiêm sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mãng cầu xiêm là loại trái cây nhiệt đới giàu dinh dưỡng, cung cấp nhiều vitamin C, kali, đồng, sắt và magie, giúp tăng cường miễn dịch, chuyển hóa năng lượng và bảo vệ tim mạch tự nhiên. Sự kết hợp độc đáo của các hợp chất sinh học biến mãng cầu xiêm trở thành món ăn vừa thơm ngon vừa lành mạnh cho chế độ ăn cân bằng.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường miễn dịch và giảm viêm
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu vitamin C và chất chống oxy hóa tự nhiên, mãng cầu xiêm giúp củng cố hệ miễn dịch đồng thời giảm phản ứng viêm trong cơ thể. Các hợp chất sinh học như flavonoid, alkaloid và phenolic giúp bảo vệ tế bào trước stress oxy hóa và ngăn ngừa tổn thương do gốc tự do, hỗ trợ nâng cao sức đề kháng tổng thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe tim mạch và tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Mãng cầu xiêm là nguồn chất xơ thực phẩm dồi dào giúp điều hòa nhu động ruột và duy trì cân bằng đường ruột. Lượng chất xơ cùng hàm lượng kali tự nhiên còn hỗ trợ giảm cholesterol xấu (LDL), cải thiện tuần hoàn máu và góp phần bảo vệ hệ tim mạch khỏe mạnh.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ duy trì huyết áp ổn định
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Nhờ hàm lượng kali phong phú và các hợp chất thực vật tự nhiên, mãng cầu xiêm giúp điều hòa huyết áp và duy trì cân bằng dịch trong cơ thể, hỗ trợ thư giãn mạch máu và tăng cường chức năng tim mạch.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giàu chất chống oxy hóa bảo vệ tế bào
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Mãng cầu xiêm chứa nhiều chất chống oxy hóa mạnh như acetogenin, acid phenolic và vitamin C giúp trung hòa các gốc tự do có hại, góp phần bảo vệ tế bào trước quá trình lão hóa sớm và chăm sóc làn da khỏe đẹp.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giàu dưỡng chất và thanh mát nhẹ nhàng
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Ít chất béo nhưng giàu vi chất thiết yếu, mãng cầu xiêm mang lại nguồn năng lượng bền bỉ mà không gây cảm giác nặng nề. Kết cấu mịn dẻo cùng vị chua ngọt hài hòa vừa đáp ứng trải nghiệm thưởng thức vừa bổ sung dưỡng chất cho cơ thể.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know
        </h2>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              The Health-Conscious Superfruit:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Globally recognized for its legendary &ldquo;anticancer&rdquo; properties, our soft dried soursop preserves the essential nutrients of the fresh fruit, offering a functional and exotic treat.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhanced, Captivating Taste Profile:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Soursop features a complex blend of citrus, strawberry, and pineapple notes. By being lightly sweetened, the natural tartness is perfectly balanced, creating a mouthwatering taste experience that stands completely apart from common dried fruits.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              A Luxury Option for Premium Portfolios:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Crafted with precise moisture control to ensure a soft, chewy texture, this premium product is an upscale selection ideal for gourmet retail, high-end snack brands, and gift confectionery.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Certified B2B Production &amp; Custom Packaging:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Fully equipped for global trade, we offer premium bulk wholesale and tailored OEM private label solutions. Our world-class facility holds BRC, ISO 22000, Kosher, Halal, Smeta, and FDA certifications.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
      </section>

      <section className="space-y-3">
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us</strong> for quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Benefits of soursop, main ingredient of soft dried soursop
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Soursop is a nutrient-rich tropical fruit packed with vitamin C, potassium, copper, iron, and magnesium, offering a natural boost to immunity, metabolism, and heart health. Its unique combination of bioactive compounds makes it both a wholesome and flavorful addition to a balanced diet.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Boosts Immunity and Reduces Inflammation
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Rich in vitamin C and natural antioxidants, soursop helps strengthen the immune system while reducing inflammation throughout the body. Its bioactive compounds, including flavonoids, alkaloids, and phenolics, help protect cells against oxidative stress and prevent damage caused by free radicals. Regular consumption of antioxidant-rich fruits like soursop may support the body&rsquo;s defense system and contribute to overall vitality.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Supports Heart and Digestive Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Soursop is an excellent source of dietary fiber, which aids digestion by promoting regular bowel movements and maintaining gut balance. The fruit&rsquo;s fiber also supports heart health by helping lower LDL (bad cholesterol) and improving circulation. Together with its natural potassium content, these properties make soursop beneficial for maintaining a healthy cardiovascular system.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Promotes Healthy Blood Pressure Levels
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Thanks to its rich potassium content and natural plant compounds, soursop may help regulate blood pressure and support proper fluid balance in the body. Some studies suggest that certain bioactive compounds in soursop may act as mild ACE inhibitors, helping relax blood vessels and improve overall cardiovascular function.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              High in Antioxidants for Cellular Protection
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Soursop contains several powerful antioxidants such as acetogenins, phenolic acids, and vitamin C, which help neutralize harmful free radicals. These compounds play a vital role in protecting cells from premature aging and oxidative damage. The presence of these antioxidants makes soursop not only nutritious but also beneficial for maintaining healthy skin and overall cellular health.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Nutrient-Dense and Refreshing
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Low in fat yet naturally rich in essential nutrients, soursop is a satisfying snack that provides long-lasting energy without heaviness. Its creamy texture and sweet-tangy flavor deliver both indulgence and nourishment, making it an ideal fruit for those seeking balance between taste and wellness.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedRedDragonFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thông tin cần biết về sản phẩm này
          </h2>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Sức hút thị giác tự nhiên từ sắc đỏ tím rực rỡ:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Khác biệt với mọi món ăn vặt thông thường, thanh long ruột đỏ sấy dẻo của chúng tôi giữ nguyên sắc đỏ tím rực rỡ hoàn toàn tự nhiên. Gam màu đậm đà này tạo ấn tượng tức thì với người tiêu dùng về sự tươi mới, hàm lượng chất chống oxy hóa dồi dào và chất lượng cao cấp.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hương vị vượt trội hơn so với giống ruột trắng:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Đối với những khách hàng tìm kiếm trải nghiệm vị giác đậm đà hơn, thanh long ruột đỏ mang đến hương vị nhiệt đới ngọt đậm và rõ nét hơn hẳn. Nhờ công nghệ sấy nhiệt độ thấp nhẹ nhàng, lượng đường tự nhiên và hương vị đặc trưng của quả được cô đặc trọn vẹn mà không cần bổ sung bất kỳ chất tạo ngọt nào.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Nguồn dưỡng chất dồi dào cùng độ giòn nhẹ thú vị:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Mỗi miếng thưởng thức mang lại trải nghiệm kết cấu kép độc đáo: phần thịt quả dẻo mềm hòa quyện cùng vô số hạt đen li ti. Lớp vỏ hạt bổ sung chất xơ thiết yếu, trong khi nhân hạt giàu axit béo có lợi, giúp thanh long sấy dẻo không đường trở thành món ăn vặt lành mạnh giàu giá trị dinh dưỡng.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Gia công OEM linh hoạt, cung ứng sỉ &amp; chứng nhận quốc tế hàng đầu:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Được thiết kế để đáp ứng mượt mà chuỗi cung ứng toàn cầu, dù bạn cần nhập hàng xá số lượng lớn hay giải pháp nhãn hàng riêng OEM cao cấp, nhà máy của chúng tôi đều đảm bảo tuân thủ nghiêm ngặt các tiêu chuẩn quốc tế với đầy đủ chứng nhận BRC, ISO 22000, Kosher, Halal, SMETA và FDA.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chúng tôi cung cấp giải pháp đóng gói linh hoạt, phù hợp với từng thị trường và mô hình phân phối:
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (2,5 kg &times; 8 túi PE; 5 kg &times; 4 túi PE).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Tùy theo từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
        </section>

        <section className="space-y-3">
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên với khát vọng phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ nhằm lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nền nông nghiệp bền vững trên quê hương.
          </p>
          <p className="text-base text-[#465548] leading-relaxed">
            <strong className="text-[#1A261B]">Liên hệ với chúng tôi:</strong> Để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            6. Lợi ích của thanh long ruột đỏ, thành phần chính của thanh long đỏ sấy dẻo
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Thanh long ruột đỏ là loại trái cây nhiệt đới nổi bật với màu sắc rực rỡ, vị ngọt thanh mát và kết cấu mịn tự nhiên. Không chỉ thu hút về hình thức, loại quả này còn giàu dưỡng chất và chất chống oxy hóa quý giá giúp tăng cường sức khỏe tổng thể, hỗ trợ tim mạch, cân bằng tiêu hóa, nuôi dưỡng làn da và duy trì năng lượng bền bỉ.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Thanh long ruột đỏ chứa betalain — sắc tố tự nhiên giúp giảm cholesterol xấu (LDL) và gia tăng cholesterol tốt (HDL). Những hạt đen nhỏ li ti cung cấp axit béo omega-3 và omega-9 có lợi cho tim mạch, trong khi chất béo không bão hòa đơn và flavonoid góp phần bảo vệ thành mạch và giảm nguy cơ bệnh tim.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Thúc đẩy cân bằng hệ tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu chất xơ và prebiotic, thanh long giúp làm sạch đường tiêu hóa, hạn chế táo bón và duy trì hệ vi sinh đường ruột khỏe mạnh. Lượng chất xơ hòa tan còn góp phần kiểm soát đường huyết và cholesterol, hỗ trợ chức năng chuyển hóa và sức khỏe tiêu hóa lâu dài.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Nâng cao vẻ rạng rỡ cho làn da và kháng viêm tự nhiên
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Thường được biết đến như loại quả có đặc tính kháng viêm tự nhiên, thanh long giàu magie và chất chống oxy hóa giúp hỗ trợ giảm cảm giác khó chịu ở khớp và tăng cường sức khỏe xương khớp, góp phần duy trì sự dẻo dai và linh hoạt trong lối sống năng động.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường năng lượng và khả năng hấp thu sắt
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Giàu sắt thực vật, thanh long hỗ trợ quá trình vận chuyển oxy và sản sinh năng lượng cho cơ thể. Lượng vitamin C tự nhiên sẵn có trong quả còn thúc đẩy hấp thu sắt hiệu quả hơn, cải thiện trao đổi chất và giảm cảm giác mệt mỏi.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ ổn định đường huyết
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chất xơ trong thanh long làm chậm tốc độ hấp thu đường, giúp điều hòa đường huyết và hạn chế tình trạng tăng đột biến sau bữa ăn. Nhờ chỉ số đường huyết thấp, đây là lựa chọn thông minh cho thực đơn cân bằng và người cần kiểm soát đường huyết.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Good to know about this product
        </h2>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Subconscious Consumer Appeal via Vibrant Magenta:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Unlike any ordinary snack, our soft dried red dragon fruit retains its intense, naturally vibrant magenta hue. This deep, rich color acts as a subconscious trigger, instantly signaling freshness, high antioxidant levels, and an appetizing premium quality to the end consumer.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Superior Flavor Profile Over White Varieties:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              For buyers seeking a bolder taste experience, the red-fleshed variety delivers a noticeably richer and sweeter tropical profile. Through our gentle low-temperature dehydration, the fruit&rsquo;s natural sugars and deep exotic notes are intensely concentrated, eliminating any need for sweeteners.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Nutritional Powerhouse with an Engaging Crunch:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Every chew offers a dual-texture experience: a soft fruit pulp embedded with countless tiny seeds. The seed coats supply vital dietary fiber, while the inner kernels are packed with essential fatty acids, making this unsweetened dragon fruit a highly functional, healthy snack.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Flexible OEM, Bulk Supply &amp; Tier-1 Certifications:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Designed to fit seamlessly into global supply chains. Whether you require bulk wholesale or premium OEM private label solutions, our facility ensures strict international compliance. We proudly hold BRC, ISO 22000, Kosher, Halal, Smeta, and FDA certifications, guaranteeing smooth customs clearance and top-tier quality control.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Packaging
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          We provide flexible packaging solutions, suitable for each market and distribution model:
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
      </section>

      <section className="space-y-3">
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien with a passion for serving, researching and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributing to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
        <p className="text-base text-[#465548] leading-relaxed">
          <strong className="text-[#1A261B]">Contact us:</strong> For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          6. Benefits of red dragon fruit, main ingredient of soft dried red dragon fruit
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Red dragon fruit is a tropical gem celebrated for its vivid color, refreshing sweetness, and naturally smooth texture. Beyond its striking appearance, it is filled with valuable nutrients and antioxidants that support overall health, enhancing heart function, digestive balance, skin vitality, and sustained energy.
        </p>

        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Heart Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Red dragon fruit contains betalains, natural pigments that help lower LDL (&ldquo;bad&rdquo;) cholesterol while increasing HDL (&ldquo;good&rdquo;) cholesterol levels. The tiny black seeds provide omega-3 and omega-9 fatty acids that promote cardiovascular health, while monounsaturated fats and flavonoids further protect blood vessels and reduce the risk of heart disease.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Promote Digestive Balance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Rich in fiber and prebiotics, dragon fruit helps cleanse the digestive tract, prevent constipation, and maintain a healthy gut microbiome. Its soluble fiber also aids in controlling blood sugar and cholesterol levels, contributing to improved metabolic function and long-term digestive wellness.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Skin Radiance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Often called a natural anti-inflammatory fruit, dragon fruit contains magnesium and antioxidants that help relieve joint discomfort and support bone strength. These nutrients play an essential role in maintaining flexibility and mobility as part of an active lifestyle.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Boost Energy and Iron Absorption
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Rich in plant-based iron, dragon fruit supports oxygen transport and energy production throughout the body. The vitamin C naturally present in the fruit enhances iron absorption, improving metabolism and helping reduce fatigue.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Stabilize Blood Sugar Levels
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The fiber in dragon fruit slows sugar absorption, helping regulate blood glucose and prevent sharp spikes after meals. Combined with its low glycemic profile, this makes dragon fruit a smart addition to balanced diets and beneficial for individuals managing diabetes.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SoftDriedWhiteDragonFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Thanh long ruột trắng sấy tự nhiên &ndash; Món ăn vặt không đường tốt cho sức khỏe
          </h2>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Thanh long ruột trắng sấy dẻo thuần tự nhiên:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Được chế biến hoàn toàn không phụ gia nhân tạo, dòng thanh long sấy dẻo không đường này mang đến hương vị thanh khiết đặc trưng, là món ăn vặt nhẹ nhàng không gây cảm giác ngán cho người tiêu dùng quan tâm sức khỏe.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hồ sơ dưỡng chất cô đặc vượt trội:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Do thanh long ruột trắng tươi có hàm lượng nước tự nhiên rất cao, quy trình sấy nhẹ nhàng của chúng tôi tạo nên thành phẩm cô đặc cao cấp với tỷ lệ thu hồi dưới 10%, khóa trọn tinh túy và giá trị dinh dưỡng nguyên bản của trái cây.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hiệu ứng ốc đảo từ vùng đất nắng gió:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Được thu hoạch từ những vùng đất khô hạn chan hòa ánh nắng, loài cây giàu sức sống này chắt lọc nên từng trái thanh long mọng nước và thanh mát đến kỳ lạ &mdash; sự tương phản tuyệt diệu của thiên nhiên được lưu giữ trọn vẹn trong từng lát sấy dẻo.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Độ giòn nhẹ thú vị &amp; giàu giá trị dinh dưỡng:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Là một trong số ít loại trái cây mà người dùng thưởng thức trọn vẹn cả hạt một cách dễ dàng, món ăn vặt lành mạnh này mang lại cảm giác giòn nhẹ vui miệng. Hàng ngàn hạt đen li ti cung cấp nguồn chất xơ thực phẩm dồi dào từ lớp vỏ hạt và lượng axit béo thiết yếu đáng kể bên trong nhân hạt.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói &amp; Chứng nhận
          </h2>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (2,5 kg &times; 8 túi PE; 5 kg &times; 4 túi PE).
            </li>
            <li>
              <strong className="text-[#1A261B]">Chứng nhận nhà máy:</strong> BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
            </li>
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Natural Dehydrated White-Fleshed Dragon Fruit &ndash; Unsweetened &amp; Healthy Snack
        </h2>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              All-Natural Soft Dried White Dragon Fruit:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Crafted with zero artificial additives, this unsweetened dragon fruit delivers a pure, typical taste that serves as a perfect guilt-free snack for health-conscious consumers.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Highly Concentrated Nutrient Profile:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Because the fresh white-fleshed dragon fruit is naturally very aqueous, our gentle dehydration process results in an incredibly premium form with a yield of less than 10%, locking in the fruit&rsquo;s ultimate essence and wholesome goodness.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              The Oasis Effect of Arid Terroirs:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Harvested from sun-drenched, arid regions, these resilient plants miracle a fruit that is remarkably juicy and refreshingly cool&mdash;a fascinating contrast of nature captured beautifully in this dehydrated tropical fruit.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              An Engaging, Functional Crunch:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              As one of the rare fruits where you enjoy the seeds effortlessly, this healthy snack offers a delightful crunch. The countless tiny seeds provide a rich source of dietary fiber from the seed coats and a significant amount of essential fatty acids within the kernels.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Packaging &amp; Certifications
        </h2>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Certifications:</strong> BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </li>
        </ul>
      </section>
    </div>
  );
}

function CrispyCoconutChipsFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Dừa sấy giòn 100% không chiên dầu &ndash; Món ăn vặt giòn rụm lành mạnh
          </h2>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Công nghệ sấy đặc biệt 100% không chiên dầu:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Khác với các dòng dừa chiên ngập dầu hay chiên chân không truyền thống, Dừa sấy giòn Lê Trung Thiên được chế biến bằng quy trình sấy nướng đặc biệt hoàn toàn không sử dụng dầu chiên. Nhờ đó sản phẩm đạt độ giòn rụm thanh nhẹ, không ngấy dầu và giữ nguyên hương vị thuần khiết của cơm dừa tươi.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giàu chất béo MCT tự nhiên &amp; chất xơ thực phẩm:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Với 92,2% thịt quả dừa tự nhiên, từng lát dừa cung cấp nguồn chất béo bão hòa chuỗi trung bình (MCT) dễ chuyển hóa thành năng lượng sạch cùng lượng chất xơ thực phẩm dồi dào hỗ trợ tiêu hóa khỏe mạnh.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Đa dạng cách thưởng thức &amp; ứng dụng F&amp;B:
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Phù hợp thưởng thức trực tiếp như món ăn vặt lành mạnh mỗi ngày hoặc dùng làm topping giòn thơm cho sữa chua, kem tươi, sinh tố, ngũ cốc granola, salad và hỗn hợp các loại hạt dinh dưỡng.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói &amp; Chứng nhận
          </h2>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh thiết kế và in nhãn đa ngôn ngữ theo thương hiệu riêng (OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 12 kg đóng kèm túi PE bảo vệ độ giòn tối ưu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Chứng nhận nhà máy:</strong> BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
            </li>
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. 100% Oil-Free Baked Coconut Chips &ndash; Crisp, Clean &amp; Flavorful
        </h2>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Special Oil-Free Drying Procedure:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Instead of deep-frying or vacuum-frying, our coconut chips are crafted via a specialized 100% oil-free drying process. This preserves an airy, snappy crunch and clean nutty flavor without added cooking oils or greasy aftertaste.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Natural Source of MCTs &amp; Dietary Fiber:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Made with 92.2% fresh Vietnamese coconut flesh, every chip naturally contains beneficial medium-chain triglycerides (MCTs) alongside rich dietary fiber to support clean energy and digestive wellness.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Versatile Culinary &amp; Snacking Uses:
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Enjoy straight from the pouch as a light crispy snack, or sprinkle over yogurt bowls, ice cream, smoothie bowls, breakfast cereals, trail mixes, and gourmet salads.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Packaging &amp; Certifications
        </h2>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand with multilingual labels (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Master carton 12 kg packed with sealed inner PE bags to lock in crispness.
          </li>
          <li>
            <strong className="text-[#1A261B]">Certifications:</strong> BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </li>
        </ul>
      </section>
    </div>
  );
}

function ChocolateDippedBananaFullContent({lang}: {lang: 'en' | 'vi'}) {
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            1. Thông tin sản phẩm
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chuối sấy dẻo nhúng sô-cô-la là sự tái hiện tinh tế của món ăn vặt nhiệt đới truyền thống. Đội ngũ R&amp;D của Lê Trung Thiên tuyển chọn kỹ lưỡng những trái chuối chín tới, sấy nhẹ để giữ trọn kết cấu mềm mịn và vị ngọt tự nhiên, sau đó nhúng một nửa trong sô-cô-la đen nguyên chất. Kết quả là sự hòa quyện êm dịu nhưng đầy tinh tế giữa vị ngọt béo, mượt mà và thơm nhẹ mùi ca cao — kết hợp hài hòa giữa nét quen thuộc và sáng tạo hiện đại, lý tưởng cho người yêu thích món tráng miệng mới lạ và đích thực.
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Tên sản phẩm:</strong> Chuối sấy dẻo nhúng sô-cô-la (CHOCOLATE DIPPED DRIED BANANA)
            </li>
            <li>
              <strong className="text-[#1A261B]">Thành phần:</strong> Chuối sấy dẻo (68%) (chuối, chất chống oxy hóa (sodium metabisulfite – INS 223)); Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).
            </li>
            <li>
              <strong className="text-[#1A261B]">Hạn sử dụng:</strong> 18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C.
            </li>
            <li>
              <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong> Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
            </li>
          </ul>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Lợi ích của chuối — thành phần chính trong chuối sấy dẻo nhúng sô-cô-la
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Chuối là nguồn năng lượng và dưỡng chất thiết yếu cô đọng của tự nhiên. Giàu vitamin, khoáng chất và chất xơ prebiotic, chuối giúp tăng cường miễn dịch, hỗ trợ tiêu hóa, cân bằng huyết áp và duy trì sức bền dẻo dai.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường hệ miễn dịch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chuối chứa vitamin B6 và vitamin C — những dưỡng chất thiết yếu để tổng hợp protein miễn dịch và chất chống oxy hóa. Là một prebiotic tự nhiên, chuối còn nuôi dưỡng lợi khuẩn đường ruột, giúp tăng sức đề kháng và khả năng phục hồi của cơ thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tim mạch và kiểm soát huyết áp
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng kali cao trong chuối giúp điều hòa nhịp tim và cân bằng lượng natri, góp phần duy trì huyết áp ổn định và bảo vệ sức khỏe tim mạch.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cải thiện cân bằng tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Tinh bột kháng và chất xơ prebiotic trong chuối hỗ trợ hệ vi sinh đường ruột khỏe mạnh, giảm đầy hơi và giúp tiêu hóa êm ái. Chuối chín cung cấp chất xơ hòa tan giúp tạo cảm giác no lâu và dễ chịu đường ruột.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường thể lực và sức bền
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Với lượng glucose tự nhiên và carbohydrate dễ tiêu hóa, chuối mang lại nguồn năng lượng nhanh cho vận động viên và người năng động, hỗ trợ phục hồi cơ bắp và duy trì sức bền sau khi vận động.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Chắc khỏe xương và tăng hấp thu khoáng chất
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Các hợp chất prebiotic trong chuối giúp tăng cường khả năng hấp thu canxi và mật độ xương, trong khi kali giúp trung hòa tải lượng axit có thể làm yếu xương, hỗ trợ bảo vệ hệ xương lâu dài.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Thông điệp
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng nghiên cứu và công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây, nâng cao giá trị nông sản Việt Nam và thúc đẩy phát triển bền vững.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Liên hệ
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Liên hệ với chúng tôi để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          1. Product Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          CHOCOLATE DIPPED DRIED BANANA is a refined reinterpretation of a traditional tropical snack. Le Trung Thien&rsquo;s R&amp;D team carefully selected ripe bananas, gently dried to maintain their creamy texture and natural sweetness, then dipped halfway in fine dark chocolate. The result is a comforting yet sophisticated fusion of flavor &mdash; smooth, sweet, and delicately nutty. This modern creation transforms a familiar favorite into an artisanal experience that blends nostalgia with innovation, ideal for dessert lovers seeking something both new and authentic.
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Product name:</strong> CHOCOLATE DIPPED DRIED BANANA
          </li>
          <li>
            <strong className="text-[#1A261B]">Ingredients:</strong> Soft dried banana (68%) (banana, antioxidant (sodium metabisulfite &ndash; INS 223)); Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).
          </li>
          <li>
            <strong className="text-[#1A261B]">Shelf Life:</strong> 18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
          </li>
          <li>
            <strong className="text-[#1A261B]">Storage Conditions:</strong> Store in a cool, dry place and avoid direct sunlight.
          </li>
        </ul>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Benefits of banana, main ingredient of chocolate dipped dried banana
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Bananas are nature&rsquo;s compact source of energy and essential nutrients. Rich in vitamins, minerals, and prebiotic fibers, they help strengthen immunity, support digestion, balance blood pressure, and maintain sustained vitality.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Strengthen the Immune System
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Bananas contain vitamin B6 and vitamin C, essential for producing immune proteins and antioxidants. As a natural prebiotic, bananas also nurture beneficial gut bacteria, enhancing the body&rsquo;s ability to fight infections and maintain overall resilience.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Heart Function and Blood Pressure Control
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              High in potassium, bananas help regulate heart rhythm and reduce sodium levels, contributing to lower blood pressure and better cardiovascular balance.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Improve Digestive Balance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Resistant starch and prebiotic fibers in bananas support gut health, ease bloating, and promote smooth digestion. Ripe bananas provide soluble fiber that aids satiety and intestinal comfort.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Physical Performance
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              With natural glucose and easy-to-digest carbohydrates, bananas deliver quick energy for athletes and active individuals, supporting muscle recovery and endurance after physical activity.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Strengthen Bones and Improve Mineral Absorption
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Prebiotic compounds in bananas enhance calcium absorption and bone density, while potassium neutralizes acid loads that can weaken bones, helping preserve skeletal health over time.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package
        </h2>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Message
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies research and technology to preserve the natural flavors of fruits, elevate the value of Vietnamese agriculture, and promote sustainable development.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Contact us
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function ChocolateDippedMangoFullContent({
  lang,
  variant = 'whole',
}: {
  lang: 'en' | 'vi';
  variant?: 'whole' | 'cut';
}) {
  const isCut = variant === 'cut';
  const viName = isCut
    ? 'Xoài cắt sấy dẻo nhúng sô-cô-la'
    : 'Xoài sấy dẻo nhúng sô-cô-la';
  const enName = isCut
    ? 'CHOCOLATE DIPPED CUT DRIED MANGO'
    : 'CHOCOLATE DIPPED DRIED MANGO';
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            1. Thông tin sản phẩm
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            {isCut
              ? 'Xoài cắt sấy dẻo nhúng sô-cô-la là sự hòa quyện tinh tế giữa vị ngọt nhiệt đới và nét sang trọng đầy lôi cuốn. Đội ngũ R&D của Lê Trung Thiên đã làm mới món xoài sấy dẻo kinh điển với phiên bản cắt miếng vừa ăn và nhúng một nửa trong lớp sô-cô-la đen mịn mượt — tạo nên sự tương phản hài hòa giữa vị trái cây tươi sáng và hương ca cao nồng nàn. Mỗi miếng mang đến sự cân bằng hoàn hảo giữa vị chua ngọt thanh của xoài và độ mượt ngọt dịu của sô-cô-la, tiện lợi để thưởng thức ở mọi nơi.'
              : 'Xoài sấy dẻo nhúng sô-cô-la là sự hòa quyện tinh tế giữa vị ngọt nhiệt đới và nét sang trọng đầy lôi cuốn. Đội ngũ R&D của Lê Trung Thiên đã làm mới món xoài sấy dẻo kinh điển bằng cách nhúng một nửa trong lớp sô-cô-la đen mịn mượt — tạo nên sự tương phản hài hòa giữa vị trái cây tươi sáng và hương ca cao nồng nàn. Mỗi miếng mang đến sự cân bằng hoàn hảo giữa vị chua ngọt thanh của xoài và độ mượt ngọt dịu của sô-cô-la, nâng tầm món ăn vặt quen thuộc thành trải nghiệm tinh tế.'}
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Tên sản phẩm:</strong> {viName} ({enName})
            </li>
            <li>
              <strong className="text-[#1A261B]">Thành phần:</strong> Xoài sấy dẻo (68%) (xoài, đường (đường kính trắng và dextrose monohydrate), chất điều chỉnh độ axit (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223)); Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).
            </li>
            <li>
              <strong className="text-[#1A261B]">Hạn sử dụng:</strong> 18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
            </li>
            <li>
              <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong> Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
            </li>
          </ul>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Lợi ích của xoài &mdash; thành phần chính trong xoài sấy dẻo nhúng sô-cô-la
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Xoài là siêu trái cây nhiệt đới giàu vitamin, khoáng chất và chất chống oxy hóa. Xoài giúp nuôi dưỡng cơ thể đồng thời đánh thức giác quan &mdash; kết hợp hài hòa giữa hương vị thưởng thức và lợi ích sức khỏe tự nhiên.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Cải thiện tiêu hóa và sức khỏe đường ruột
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Xoài cung cấp cả chất xơ hòa tan và không hòa tan, giúp hỗ trợ tiêu hóa, điều hòa cholesterol và duy trì hệ vi sinh đường ruột cân bằng.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ kiểm soát cân nặng lành mạnh
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Hàm lượng chất xơ cao giúp kiểm soát cảm giác thèm ăn và kéo dài cảm giác no. Xoài cung cấp nguồn năng lượng ổn định, hỗ trợ duy trì cân nặng lành mạnh mà vẫn trọn vẹn hương vị.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường sức sống cho da và tóc
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Các vitamin A, C và E trong xoài hỗ trợ sản sinh collagen, phục hồi da và giúp tóc chắc khỏe, mang lại vẻ rạng rỡ tự nhiên và bảo vệ cơ thể trước stress oxy hóa.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ giảm mức cholesterol
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Chất xơ hòa tan liên kết với cholesterol và hỗ trợ đào thải ra ngoài, thúc đẩy chuyển hóa lipid lành mạnh và cân bằng sức khỏe tim mạch.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Điều hòa huyết áp
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Xoài chứa kali giúp cân bằng lượng natri, hỗ trợ duy trì huyết áp bình thường và chức năng tim mạch. Sử dụng thường xuyên góp phần giữ ổn định sức khỏe tim mạch.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Thông điệp
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng công nghệ tiên tiến nhằm lưu giữ tinh túy nguyên bản của trái cây, nâng cao giá trị nông sản Việt Nam và hướng tới phát triển bền vững.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Liên hệ
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Liên hệ với chúng tôi để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          1. Product Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          {isCut
            ? 'CHOCOLATE DIPPED CUT DRIED MANGO is a refined harmony of tropical sweetness and premium indulgence. Le Trung Thien’s R&D team reimagined the classic soft dried mango in convenient bite-sized cut pieces dipped halfway in smooth, dark chocolate — creating a contrast between bright fruitiness and rich cocoa aroma. Each piece delivers the perfect balance of tangy mango and velvety sweetness, transforming a familiar fruit snack into a sophisticated treat.'
            : 'CHOCOLATE DIPPED DRIED MANGO is a refined harmony of tropical sweetness and premium indulgence. Le Trung Thien’s R&D team reimagined the classic soft dried mango by dipping it halfway in smooth, dark chocolate — creating a contrast between bright fruitiness and rich cocoa aroma. Each bite delivers the perfect balance of tangy mango and velvety sweetness, transforming a familiar fruit snack into a sophisticated treat.'}
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Product name:</strong> {enName}
          </li>
          <li>
            <strong className="text-[#1A261B]">Ingredients:</strong> Soft dried mango (68%) (mango, sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), antioxidant (sodium metabisulfite &ndash; INS 223)); Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).
          </li>
          <li>
            <strong className="text-[#1A261B]">Shelf Life:</strong> 18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
          </li>
          <li>
            <strong className="text-[#1A261B]">Storage Conditions:</strong> Store in a cool, dry place and avoid direct sunlight.
          </li>
        </ul>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Benefits of mango, main ingredient of chocolate dipped dried mango
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Mango is a tropical superfruit, rich in vitamins, minerals, and antioxidants. It nourishes the body while delighting the senses &mdash; blending indulgence with natural wellness.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Improve Digestive and Gut Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Mangoes provide soluble and insoluble fiber that support digestion, regulate cholesterol, and maintain a balanced gut microbiome.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Healthy Weight Management
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              High fiber content helps regulate appetite and prolong satiety. Mango provides steady energy, helping maintain healthy weight without sacrificing flavor.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Skin and Hair Vitality
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Vitamins A, C, and E in mango support collagen production, skin repair, and hair strength, promoting natural radiance and protection from oxidative stress.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Help Lower Cholesterol Levels
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Soluble fiber binds with cholesterol and aids its elimination, supporting healthy lipid metabolism and cardiovascular balance.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Regulate Blood Pressure
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Mangoes contain potassium, which balances sodium and supports normal blood pressure and heart function. Regular intake helps maintain cardiovascular stability.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package
        </h2>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Message
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies advanced technology to preserve the pure essence of fruits, enhancing the value of Vietnamese agriculture and supporting sustainable development.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Contact us
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function ChocolateDippedOrangeFullContent({
  lang,
  variant = 'whole',
}: {
  lang: 'en' | 'vi';
  variant?: 'whole' | 'cut';
}) {
  const isCut = variant === 'cut';
  const viName = isCut
    ? 'Cam cắt sấy dẻo nhúng sô-cô-la'
    : 'Cam sấy dẻo nhúng sô-cô-la';
  const enName = isCut
    ? 'CHOCOLATE DIPPED CUT DRIED ORANGE'
    : 'CHOCOLATE DIPPED DRIED ORANGE';
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            1. Thông tin sản phẩm
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            {isCut
              ? 'Cam cắt sấy dẻo nhúng sô-cô-la sở hữu hương thơm quyến rũ và vị chua thanh sảng khoái đầy khác biệt, với phiên bản cắt miếng vừa ăn tiện lợi. Đội ngũ R&D của Lê Trung Thiên đã cân chỉnh tỉ mỉ sự hài hòa giữa vị cam tươi mát và chiều sâu đậm đà của sô-cô-la đen, chỉ nhúng một nửa miếng cam nhằm lưu giữ sắc cam tự nhiên cùng hương thơm tinh dầu. Sự giao thoa giữa vị hơi đắng nhẹ của vỏ cam và sô-cô-la đen tạo nên bản hòa âm hương vị tinh tế — như một miếng nắng ấm bọc trong ca cao, đầy bất ngờ và tôn vinh vẻ đẹp của sự tương phản.'
              : 'Cam sấy dẻo nhúng sô-cô-la sở hữu hương thơm quyến rũ và vị chua thanh sảng khoái đầy khác biệt, biến những lát cam sấy dẻo đặc trưng thành món thưởng thức thượng hạng. Đội ngũ R&D của Lê Trung Thiên đã cân chỉnh tỉ mỉ sự hài hòa giữa vị cam tươi mát và chiều sâu đậm đà của sô-cô-la đen, chỉ nhúng một nửa lát cam nhằm lưu giữ sắc cam tự nhiên cùng hương thơm tinh dầu. Sự giao thoa giữa vị hơi đắng nhẹ của vỏ cam và sô-cô-la đen tạo nên bản hòa âm hương vị tinh tế — như một miếng nắng ấm bọc trong ca cao, đầy bất ngờ và tôn vinh vẻ đẹp của sự tương phản.'}
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Tên sản phẩm:</strong> {viName} ({enName})
            </li>
            <li>
              <strong className="text-[#1A261B]">Thành phần:</strong> Cam sấy dẻo (68%) (cam, đường (bao gồm đường kính trắng và dextrose monohydrate), chất điều chỉnh độ axit (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223)). Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).
            </li>
            <li>
              <strong className="text-[#1A261B]">Hạn sử dụng:</strong> 18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
            </li>
            <li>
              <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong> Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
            </li>
          </ul>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Lợi ích của cam &mdash; thành phần chính trong cam sấy dẻo nhúng sô-cô-la
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Cam vàng (Navel orange) được đánh giá cao nhờ hương vị tươi sáng và giá trị dinh dưỡng cân bằng vượt trội. Cam giàu vitamin C, chất xơ, folate, kali và flavonoid tự nhiên &mdash; cùng nhau hỗ trợ hệ miễn dịch, tim mạch, tiêu hóa và sức sống toàn diện.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường hệ miễn dịch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Cam vàng cung cấp gần 100% nhu cầu vitamin C hàng ngày &mdash; dưỡng chất thiết yếu giúp tăng cường miễn dịch và hỗ trợ tổng hợp collagen. Vitamin C đồng thời là chất chống oxy hóa mạnh mẽ, bảo vệ tế bào khỏi tổn thương gốc tự do và củng cố hàng rào đề kháng tự nhiên.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ sức khỏe tim mạch
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Sự kết hợp giữa chất xơ hòa tan, kali và flavonoid góp phần bảo vệ hệ tim mạch khỏe mạnh. Chất xơ giúp giảm cholesterol xấu (LDL), kali hỗ trợ duy trì huyết áp ổn định, còn hợp chất hesperidin cải thiện chức năng mạch máu và tuần hoàn.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Mỗi trái cam cung cấp nguồn chất xơ dồi dào giúp điều hòa tiêu hóa và cân bằng đường ruột, thúc đẩy nhu động ruột êm ái, hạn chế táo bón và đóng vai trò như prebiotic nuôi dưỡng lợi khuẩn đường ruột.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường sức khỏe làn da
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Vitamin C giữ vai trò trung tâm trong quá trình tổng hợp collagen, duy trì độ đàn hồi và săn chắc của làn da. Đặc tính chống oxy hóa còn giúp bảo vệ da trước tia UV và lão hóa sớm, mang lại vẻ rạng rỡ khỏe khoắn.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ ngăn ngừa sỏi thận
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Axit citric và hợp chất citrate tự nhiên trong cam vàng giúp tăng nồng độ citrate trong nước tiểu, từ đó giảm nguy cơ hình thành sỏi thận gốc canxi và hỗ trợ giữ sức khỏe thận, cấp nước tốt hơn.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm viêm và stress oxy hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Cam vàng chứa hơn 60 loại flavonoid, bao gồm hesperidin và naringenin, giúp trung hòa gốc tự do và giảm viêm. Nhóm chất chống oxy hóa này hỗ trợ sức khỏe bền vững lâu dài và giúp giảm nguy cơ các bệnh mạn tính.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Thông điệp
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên! Lê Trung Thiên với đam mê phụng sự, nghiên cứu và ứng dụng tiến bộ khoa học công nghệ để lưu giữ hương vị tự nhiên nhất của trái cây trong quá trình chế biến, góp phần nâng cao giá trị nông sản Việt Nam và thúc đẩy nông nghiệp bền vững trên quê hương.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Liên hệ
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Liên hệ với chúng tôi để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          1. Product Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          {isCut
            ? 'CHOCOLATE DIPPED CUT DRIED ORANGE — Uniquely zesty and aromatic, this convenient bite-sized cut edition transforms our signature dried orange slices into an elegant gourmet delight. The R&D team at Le Trung Thien carefully perfected the balance between citrus tang and chocolate depth, coating only half each piece to preserve its natural color and fragrance. The interplay between slightly bitter orange peel and dark chocolate creates a sophisticated harmony of flavors. Every piece feels like a luxurious bite of sunshine wrapped in cocoa, an unexpected twist that highlights the beauty of contrasts.'
            : 'CHOCOLATE DIPPED DRIED ORANGE — Uniquely zesty and aromatic, this product transforms our signature dried orange slices into an elegant gourmet delight. The R&D team at Le Trung Thien carefully perfected the balance between citrus tang and chocolate depth, coating only half the slice to preserve its natural color and fragrance. The interplay between slightly bitter orange peel and dark chocolate creates a sophisticated harmony of flavors. Every piece feels like a luxurious bite of sunshine wrapped in cocoa, an unexpected twist that highlights the beauty of contrasts.'}
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Product name:</strong> {enName}
          </li>
          <li>
            <strong className="text-[#1A261B]">Ingredients:</strong> Soft dried orange (68%) (orange, sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223)). Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).
          </li>
          <li>
            <strong className="text-[#1A261B]">Shelf Life:</strong> 18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
          </li>
          <li>
            <strong className="text-[#1A261B]">Storage Conditions:</strong> Store in a cool, dry place and avoid direct sunlight.
          </li>
        </ul>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Benefits of orange, main ingredient of chocolate dipped dried orange
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Navel oranges are highly valued for their bright flavor and exceptional nutritional balance. They are naturally rich in vitamin C, fiber, folate, potassium, and flavonoids, which together promote immune health, heart function, digestion, and overall vitality.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Strengthen the Immune System
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Navel oranges provide nearly 100% of the daily requirement for vitamin C, a vital nutrient that supports the immune system and helps the body produce collagen. Vitamin C also acts as a potent antioxidant, protecting cells from free radical damage and enhancing the body&rsquo;s natural defense against infections.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Heart Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The combination of soluble fiber, potassium, and flavonoids contributes to a healthy cardiovascular system. Fiber helps lower LDL (&ldquo;bad&rdquo;) cholesterol, while potassium assists in maintaining normal blood pressure. Antioxidant compounds such as hesperidin improve blood vessel function and circulation, helping protect the heart from oxidative stress.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Aid Digestion
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Each orange provides a good source of dietary fiber that supports digestive regularity and gut balance. Fiber promotes smooth bowel movements, prevents constipation, and acts as a prebiotic that nourishes beneficial bacteria in the intestines.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Skin Health
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Vitamin C plays a central role in collagen synthesis, maintaining the skin&rsquo;s elasticity and firmness. Its antioxidant properties help protect the skin from UV exposure and premature aging, promoting a healthy, radiant appearance.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Help Prevent Kidney Stones
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The citric acid and natural citrate compounds in navel oranges increase urinary citrate levels, reducing the likelihood of calcium-based kidney stone formation. Including oranges regularly in the diet can help maintain kidney health and hydration.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Reduce Inflammation and Oxidative Stress
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Navel oranges contain over sixty types of flavonoids, including hesperidin and naringenin, which help neutralize free radicals and reduce inflammation. These antioxidants support long-term wellness and help lower the risk of chronic diseases such as cardiovascular disorders and certain cancers.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package
        </h2>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your own brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> According to each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Message
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature! Le Trung Thien, with a passion for serving, researching, and applying scientific and technological advances to preserve the most natural flavor of fruits in the processing process, contributes to raising the value of Vietnamese agricultural products and promoting sustainable agriculture in the homeland.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Contact us
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

function ChocolateDippedPineappleFullContent({
  lang,
  variant = 'whole',
}: {
  lang: 'en' | 'vi';
  variant?: 'whole' | 'cut';
}) {
  const isCut = variant === 'cut';
  const viName = isCut
    ? 'Dứa cắt sấy dẻo nhúng sô-cô-la'
    : 'Dứa sấy dẻo nhúng sô-cô-la';
  const enName = isCut
    ? 'CHOCOLATE DIPPED CUT DRIED PINEAPPLE'
    : 'CHOCOLATE DIPPED DRIED PINEAPPLE';
  if (lang === 'vi') {
    return (
      <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            1. Thông tin sản phẩm
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            {isCut
              ? 'Dứa cắt sấy dẻo nhúng sô-cô-la là bước phát triển táo bạo từ món dứa sấy truyền thống, kết hợp nét tươi sáng nhiệt đới cùng chiều sâu đậm đà của sô-cô-la đen trong phiên bản cắt miếng vừa ăn tiện lợi. Mỗi miếng dứa vàng ươm được nhúng một nửa, giúp vị chua thanh tự nhiên hòa quyện hài hòa với lớp phủ sô-cô-la đắng dịu mịn mượt. Thành quả là món ăn vặt thanh mát nhưng đầy sang trọng — mọng vị, tươi mới và cân bằng hoàn hảo. Được phát triển bởi đội ngũ R&D của Lê Trung Thiên, sản phẩm lưu giữ trọn vẹn tinh thần nắng ấm nhiệt đới và sự tinh tế của nghệ thuật làm bánh kẹo cao cấp.'
              : 'Dứa sấy dẻo nhúng sô-cô-la là bước phát triển táo bạo từ món dứa sấy truyền thống, kết hợp nét tươi sáng nhiệt đới cùng chiều sâu đậm đà của sô-cô-la đen. Mỗi khoanh dứa vàng ươm được nhúng một nửa, giúp vị chua thanh tự nhiên hòa quyện hài hòa với lớp phủ sô-cô-la đắng dịu mịn mượt. Thành quả là món ăn vặt thanh mát nhưng đầy sang trọng — mọng vị, tươi mới và cân bằng hoàn hảo. Được phát triển bởi đội ngũ R&D của Lê Trung Thiên, sản phẩm lưu giữ trọn vẹn tinh thần nắng ấm nhiệt đới và sự tinh tế của nghệ thuật làm bánh kẹo cao cấp.'}
          </p>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Tên sản phẩm:</strong> {viName} ({enName})
            </li>
            <li>
              <strong className="text-[#1A261B]">Thành phần:</strong> Dứa sấy dẻo (68%) (dứa, đường (đường kính trắng và dextrose monohydrate), chất điều chỉnh độ axit (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223)); Sô-cô-la đen nguyên chất (32%) (ca cao mass, đường, bơ ca cao, chất nhũ hóa (INS 322(i)), hương vani tự nhiên).
            </li>
            <li>
              <strong className="text-[#1A261B]">Hạn sử dụng:</strong> 18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
            </li>
            <li>
              <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong> Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
            </li>
          </ul>
        </section>

        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            2. Lợi ích của dứa &mdash; thành phần chính trong dứa sấy dẻo nhúng sô-cô-la
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Dứa là loại trái cây nhiệt đới nổi tiếng với hương vị tươi sáng và nguồn dinh dưỡng dồi dào. Giàu vitamin C, mangan và enzyme bromelain, dứa giúp hỗ trợ tiêu hóa, giảm viêm và tăng cường sức sống toàn diện.
          </p>
          <div className="space-y-5 pl-0 sm:pl-6">
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Thúc đẩy phục hồi và tái tạo mô
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Enzyme bromelain trong dứa hỗ trợ làm lành mô và tái tạo da, giúp giảm sưng viêm và đẩy nhanh quá trình phục hồi tự nhiên của cơ thể.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm viêm
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Đặc tính kháng viêm tự nhiên của bromelain góp phần bảo vệ cơ thể trước các tình trạng mạn tính như viêm khớp và các vấn đề tim mạch.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ tiêu hóa
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Sự kết hợp giữa chất xơ và bromelain hỗ trợ hệ tiêu hóa khỏe mạnh bằng cách tăng cường phân giải protein và duy trì nhu động ruột đều đặn.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Giảm khó chịu ở khớp
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Các hợp chất kháng viêm trong dứa giúp xoa dịu cảm giác cứng khớp và đau nhức, hỗ trợ sự dẻo dai và thoải mái cho lối sống năng động.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Hỗ trợ kiểm soát cân nặng lành mạnh
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Ít calo và giàu chất xơ, dứa giúp thỏa mãn cơn thèm ngọt tự nhiên đồng thời hỗ trợ kiểm soát cảm giác thèm ăn và cân bằng chuyển hóa.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1A261B] mb-1">
                Tăng cường phục hồi sau tập luyện
              </h3>
              <p className="text-base text-[#465548] leading-relaxed">
                Bromelain cùng các chất chống oxy hóa trong dứa giúp giảm đau nhức cơ và phản ứng viêm, là món ăn nhẹ lý tưởng sau khi vận động.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            3. Quy cách đóng gói
          </h2>
          <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
            <li>
              <strong className="text-[#1A261B]">Đóng gói bán lẻ:</strong> Túi zipper, túi giấy kraft, v.v., tùy chỉnh theo thương hiệu riêng của bạn (hỗ trợ OEM/ODM).
            </li>
            <li>
              <strong className="text-[#1A261B]">Đóng gói hàng xá (Bulk):</strong> Thùng carton 20 kg (8 túi PE &times; 2,5 kg; 4 túi PE &times; 5 kg).
            </li>
            <li>
              <strong className="text-[#1A261B]">MOQ linh hoạt:</strong> Điều chỉnh phù hợp với từng thị trường xuất khẩu.
            </li>
            <li>
              <strong className="text-[#1A261B]">Hỗ trợ:</strong> Thiết kế bao bì, in ấn và nhãn phụ đa ngôn ngữ (EN/FR/JP/KR/AR/ES...).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            4. Chứng nhận
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            5. Thông tin vận chuyển
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Hỗ trợ vận chuyển toàn cầu.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Thông điệp
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Mỗi sản phẩm là lời tri ân dành cho Cộng đồng và Thiên nhiên. Lê Trung Thiên ứng dụng đổi mới khoa học và công nghệ để lưu giữ hương vị đích thực của trái cây, nâng cao giá trị toàn cầu của nông sản Việt Nam và thúc đẩy phát triển bền vững.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            Liên hệ
          </h2>
          <p className="text-base text-[#465548] leading-relaxed">
            Liên hệ với chúng tôi để nhận báo giá, yêu cầu mẫu thử hoặc hợp tác OEM/nhãn hàng riêng.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-10 border-t border-[#EAEDE4] space-y-10 max-w-4xl">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          1. Product Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          {isCut
            ? 'CHOCOLATE DIPPED CUT DRIED PINEAPPLE is a bold evolution of traditional dried pineapple, combining tropical brightness with the deep richness of dark chocolate in convenient bite-sized cut pieces. Each golden piece is half-dipped, allowing the pineapple’s natural acidity to blend harmoniously with the smooth bittersweet coating. The result is a refreshing yet indulgent snack — bright, juicy, and perfectly balanced. Developed by Le Trung Thien’s R&D team, this product captures the spirit of tropical sunshine and the refinement of premium confectionery in one modern creation.'
            : 'CHOCOLATE DIPPED DRIED PINEAPPLE is a bold evolution of traditional dried pineapple, combining tropical brightness with the deep richness of dark chocolate. Each golden slice is half-dipped, allowing the pineapple’s natural acidity to blend harmoniously with the smooth bittersweet coating. The result is a refreshing yet indulgent snack — bright, juicy, and perfectly balanced. Developed by Le Trung Thien’s R&D team, this product captures the spirit of tropical sunshine and the refinement of premium confectionery in one modern creation.'}
        </p>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Product name:</strong> {enName}
          </li>
          <li>
            <strong className="text-[#1A261B]">Ingredients:</strong> Soft dried pineapple (68%) (pineapple, sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), antioxidant (sodium metabisulfite &ndash; INS 223)); Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).
          </li>
          <li>
            <strong className="text-[#1A261B]">Shelf Life:</strong> 18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
          </li>
          <li>
            <strong className="text-[#1A261B]">Storage Conditions:</strong> Store in a cool, dry place and avoid direct sunlight.
          </li>
        </ul>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          2. Benefits of pineapple, main ingredient of chocolate dipped dried pineapple
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Pineapple is a tropical fruit renowned for its bright flavor and rich nutrient profile. High in vitamin C, manganese, and the enzyme bromelain, it supports digestion, reduces inflammation, and promotes overall vitality.
        </p>
        <div className="space-y-5 pl-0 sm:pl-6">
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Promote Tissue Repair and Recovery
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Bromelain in pineapple assists tissue healing and skin regeneration, reducing swelling and promoting anti-inflammatory activity for faster recovery.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Reduce Inflammation
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Bromelain&rsquo;s natural anti-inflammatory properties help protect against chronic conditions such as arthritis and cardiovascular disease.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Aid Digestion
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              The combination of fiber and bromelain supports digestive health by improving protein breakdown and maintaining regular bowel movements.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Relieve Joint Discomfort
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Pineapple&rsquo;s anti-inflammatory compounds can help ease stiffness and pain, promoting flexibility and comfort for active lifestyles.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Support Healthy Weight Management
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Low in calories and rich in fiber, pineapple satisfies sweet cravings while supporting appetite control and balanced metabolism.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1A261B] mb-1">
              Enhance Post-Workout Recovery
            </h3>
            <p className="text-base text-[#465548] leading-relaxed">
              Bromelain and antioxidants in pineapple aid in reducing muscle soreness and inflammation, making it an ideal post-exercise snack.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          3. Package
        </h2>
        <ul className="space-y-2.5 text-base text-[#465548] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#1A261B]">Retail packaging:</strong> Zipper bags, kraft paper bags, etc., customized under your brand (OEM/ODM available).
          </li>
          <li>
            <strong className="text-[#1A261B]">Bulk packing:</strong> Carton 20 kg (2.5 kg &times; 8 PE bags; 5 kg &times; 4 PE bags).
          </li>
          <li>
            <strong className="text-[#1A261B]">Flexible MOQ:</strong> Adaptable for each export market.
          </li>
          <li>
            <strong className="text-[#1A261B]">Support:</strong> Multilingual packaging, printing, and sub-label design (EN/FR/JP/KR/AR/ES...).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          4. Certifications
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          5. Shipping Information
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Worldwide shipping available.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Message
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          Each product is a tribute to the Community and Nature. Le Trung Thien applies scientific and technological innovation to preserve the authentic flavor of fruits, enhancing the global value of Vietnamese agriculture and promoting sustainability.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1A261B]">
          Contact us
        </h2>
        <p className="text-base text-[#465548] leading-relaxed">
          For quotations, sample requests, or OEM/private label collaboration.
        </p>
      </section>
    </div>
  );
}

export function ProductDetailPage({
  product,
  relatedProducts,
  onBack,
  onSelectLine,
  onSelectProduct,
}: ProductDetailPageProps) {
  const {lang} = useLanguage();
  const productLineId = classifyProductLine(product);
  const displayProduct = getLocalizedProduct(product, lang);
  const viProduct = getLocalizedProduct(product, 'vi');
  const seed = SEED_PRODUCTS_BY_ID[product.id];
  const hasCustomContent = Boolean(
    seed &&
      (viProduct.fullDescription.trim() !== seed.fullDescription.trim() ||
        viProduct.ingredients.trim() !== seed.ingredients.trim() ||
        Boolean(product.fullDescriptionEn?.trim()) ||
        Boolean(product.ingredientsEn?.trim())),
  );
  const isSoftDriedMango =
    product.id === 'prod-xoai-nguyen-ban' && !hasCustomContent;
  const isSoftDriedUnsweetenedMango =
    product.id === 'prod-xoai-khong-duong' && !hasCustomContent;
  const isSoftDriedUnsweetenedBanana =
    product.id === 'prod-chuoi-khong-duong' && !hasCustomContent;
  const isMangoBar =
    product.id === 'prod-mango-bar' && !hasCustomContent;
  const isPassionFruitBar =
    product.id === 'prod-passion-fruit-bar' && !hasCustomContent;
  const isGuavaBar = product.id === 'prod-guava-bar' && !hasCustomContent;
  const isRedDragonBar =
    product.id === 'prod-red-dragon-fruit-bar' && !hasCustomContent;
  const isPapayaBar = product.id === 'prod-papaya-bar' && !hasCustomContent;
  const isJackfruitBar =
    product.id === 'prod-jackfruit-bar' && !hasCustomContent;
  const isPineappleBar =
    product.id === 'prod-pineapple-bar' && !hasCustomContent;
  const isSoftDriedPineapple =
    product.id === 'prod-thom-say-deo' && !hasCustomContent;
  const isSoftDriedPassion =
    product.id === 'prod-chanh-day' && !hasCustomContent;
  const isSoftDriedPinkGuava =
    product.id === 'prod-oi-say-deo' && !hasCustomContent;
  const isSoftDriedWhiteGuava =
    product.id === 'prod-oi-trang-say-deo' && !hasCustomContent;
  const isSoftDriedOrange =
    product.id === 'prod-cam-say-deo' && !hasCustomContent;
  const isSoftDriedPapaya =
    product.id === 'prod-du-du-say-deo' && !hasCustomContent;
  const isSoftDriedJackfruit =
    product.id === 'prod-mit-say-deo' && !hasCustomContent;
  const isSoftDriedPomeloPassion =
    product.id === 'prod-vo-buoi-chanh-day' && !hasCustomContent;
  const isSoftDriedPomelo =
    product.id === 'prod-vo-buoi' && !hasCustomContent;
  const isSoftDriedMix =
    product.id === 'prod-mix-nhiet-doi' && !hasCustomContent;
  const isSoftDriedSoursop =
    product.id === 'prod-mang-cau' && !hasCustomContent;
  const isSoftDriedRedDragon =
    product.id === 'prod-thanh-long' && !hasCustomContent;
  const isSoftDriedWhiteDragon =
    product.id === 'prod-thanh-long-trang' && !hasCustomContent;
  const isCrispyCoconutChips =
    product.id === 'prod-dua-say-gion' && !hasCustomContent;
  const isChocoBanana =
    product.id === 'prod-chuoi-socola' && !hasCustomContent;
  const isChocoMango =
    product.id === 'prod-xoai-socola' && !hasCustomContent;
  const isChocoCutMango =
    product.id === 'prod-xoai-cat-socola' && !hasCustomContent;
  const isChocoOrange =
    product.id === 'prod-cam-socola' && !hasCustomContent;
  const isChocoCutOrange =
    product.id === 'prod-cam-cat-socola' && !hasCustomContent;
  const isChocoPineapple =
    product.id === 'prod-thom-socola' && !hasCustomContent;
  const isChocoCutPineapple =
    product.id === 'prod-thom-cat-socola' && !hasCustomContent;

  const galleryImages =
    displayProduct.galleryImages && displayProduct.galleryImages.length > 0
      ? displayProduct.galleryImages
      : [displayProduct.imageUrl];

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [product.id]);

  const activeImageUrl =
    galleryImages[activeImageIndex] || displayProduct.imageUrl;

  const allGalleryMeta = [
    ...MANGO_GALLERY_META,
    ...PINEAPPLE_GALLERY_META,
    ...PASSION_GALLERY_META,
    ...PAPAYA_GALLERY_META,
    ...JACKFRUIT_GALLERY_META,
    ...RED_DRAGON_GALLERY_META,
    ...COCONUT_CHIPS_GALLERY_META,
    ...WHITE_GUAVA_GALLERY_META,
    ...CHOCO_BANANA_GALLERY_META,
    ...CHOCO_MANGO_GALLERY_META,
    ...CHOCO_CUT_MANGO_GALLERY_META,
    ...POMELO_PASSION_GALLERY_META,
    ...SOFT_DRIED_ORANGE_GALLERY_META,
    ...CHOCO_ORANGE_GALLERY_META,
    ...CHOCO_CUT_ORANGE_GALLERY_META,
    ...CHOCO_PINEAPPLE_GALLERY_META,
    ...CHOCO_CUT_PINEAPPLE_GALLERY_META,
    ...UNSWEETENED_MANGO_GALLERY_META,
    ...UNSWEETENED_BANANA_GALLERY_META,
    ...MANGO_BAR_GALLERY_META,
    ...PASSION_BAR_GALLERY_META,
    ...GUAVA_BAR_GALLERY_META,
    ...RED_DRAGON_BAR_GALLERY_META,
    ...PAPAYA_BAR_GALLERY_META,
    ...JACKFRUIT_BAR_GALLERY_META,
    ...PINEAPPLE_BAR_GALLERY_META,
  ];

  return (
    <div className="bg-white py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label={lang === 'en' ? 'Breadcrumb' : 'Đường dẫn danh mục'}
          className="flex flex-wrap items-center gap-2 text-xs text-[#5E6E60] mb-8"
        >
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-semibold text-[#315C32] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'en' ? 'Products' : 'Sản phẩm'}</span>
          </button>
          <span aria-hidden="true">/</span>
          {onSelectLine ? (
            <button
              type="button"
              onClick={() => onSelectLine(productLineId)}
              className="hover:text-[#315C32] hover:underline transition-colors cursor-pointer"
            >
              {getProductLineLabel(productLineId, lang, true)}
            </button>
          ) : (
            <span>{translateCategory(displayProduct.fruitCategory, lang)}</span>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#1A261B] font-medium truncate">
            {displayProduct.name}
          </span>
        </nav>

        {/* Contiguous Product Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sticky Studio Visual + Interactive Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]">
              <ProductVisual
                key={activeImageUrl}
                imageUrl={activeImageUrl}
                alt={displayProduct.name}
              />
            </div>

            {galleryImages.length > 1 && (
              <div
                className={`grid gap-2.5 mt-3 ${
                  galleryImages.length === 2
                    ? 'grid-cols-2 max-w-xs'
                    : galleryImages.length === 3
                      ? 'grid-cols-3'
                      : galleryImages.length === 4
                        ? 'grid-cols-4'
                        : galleryImages.length === 5
                          ? 'grid-cols-5'
                          : 'grid-cols-3 sm:grid-cols-6'
                }`}
                role="group"
                aria-label={
                  lang === 'en' ? 'Product photo gallery' : 'Thư viện ảnh sản phẩm'
                }
              >
                {galleryImages.map((imgUrl, idx) => {
                  const isActive = idx === activeImageIndex;
                  const meta = allGalleryMeta.find((m) => m.src === imgUrl);
                  const thumbAlt = meta
                    ? lang === 'en'
                      ? meta.enAlt
                      : meta.viAlt
                    : `${displayProduct.name} ${idx + 1}`;
                  return (
                    <button
                      key={imgUrl}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={thumbAlt}
                      aria-pressed={isActive}
                      className={`aspect-[4/3] rounded-lg overflow-hidden border bg-[#F7F8F4] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#315C32] ${
                        isActive
                          ? 'border-[#315C32] ring-2 ring-[#8DBF45]/50'
                          : 'border-[#E5E8E0] hover:border-[#8DBF45]'
                      }`}
                    >
                      <WatermarkedImage
                        src={imgUrl}
                        alt={thumbAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Contiguous Detail Column */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="text-xs font-medium text-[#5E6E60] mb-2">
                {translateCategory(displayProduct.fruitCategory, lang)} ·{' '}
                {lang === 'en' ? 'Flavor: ' : 'Hương vị: '}
                {translateFlavor(displayProduct.flavor, lang)}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A261B] leading-tight">
                {displayProduct.name}
              </h1>

              {isSoftDriedMango ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        NATURED BY THE RICH SILT OF THE MEKONG DELTA
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Our All-Time Best Seller:
                        </strong>{' '}
                        Globally loved snack appealing across all generations.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Premium Grade:</strong>{' '}
                        High international recognition with low added sugar, rich tropical aroma and natural chewiness.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        BỒI ĐẮP BỞI PHÙ SA TRÙ PHÚ ĐỒNG BẰNG SÔNG CỬU LONG
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Sản phẩm bán chạy nhất mọi thời đại:
                        </strong>{' '}
                        Món ăn vặt được yêu thích trên toàn cầu qua nhiều thế hệ.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Chất lượng cao cấp:</strong>{' '}
                        Được thị trường quốc tế công nhận với ít đường bổ sung, hương thơm nhiệt đới đậm đà và độ dẻo mềm tự nhiên.
                      </p>
                    </>
                  )}
                </div>
              ) : isSoftDriedUnsweetenedMango ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        100% Pure Ripe Mango &mdash; No Added Sugar
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Clean-Label Favorite:
                        </strong>{' '}
                        Gently heat-pump dried from selected Mekong Delta mangoes to retain natural golden color, tropical aroma, and tender chewiness without added refined sugar.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Pure Nutrition:</strong>{' '}
                        Naturally rich in vitamins A, C, E, dietary fiber, antioxidants, and potassium for wholesome everyday snacking.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Thuần khiết 100% Xoài Chín &mdash; Không Thêm Đường
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Lựa chọn nhãn sạch (Clean-Label):
                        </strong>{' '}
                        Sấy bơm nhiệt nhiệt độ thấp từ xoài chín vùng Đồng bằng Sông Cửu Long, giữ trọn sắc vàng tự nhiên, hương thơm nhiệt đới và độ dẻo mềm không thêm đường tinh luyện.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Dinh dưỡng thuần khiết:</strong>{' '}
                        Giàu vitamin A, C, E, chất xơ, chất chống oxy hóa và kali tự nhiên, phù hợp cho lối sống lành mạnh mỗi ngày.
                      </p>
                    </>
                  )}
                </div>
              ) : isSoftDriedUnsweetenedBanana ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Pure Ripe Banana &mdash; No Added Sugar
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Clean-Label Favorite:
                        </strong>{' '}
                        Gently dried at low temperatures from selected ripe Vietnamese bananas to retain natural sweetness, aroma, and tender chewiness with zero added refined sugar.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Wholesome Energy:</strong>{' '}
                        Naturally rich in potassium, vitamin B6, vitamin C, and prebiotic fiber for immunity, digestion, heart health, and active stamina.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Thuần khiết Chuối Chín Tự Nhiên &mdash; Không Thêm Đường
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Lựa chọn nhãn sạch (Clean-Label):
                        </strong>{' '}
                        Sấy nhiệt độ thấp từ những trái chuối chín tuyển chọn tại Việt Nam, giữ trọn vị ngọt bùi tự nhiên, hương thơm đặc trưng và độ dẻo mềm không thêm đường tinh luyện.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Nguồn năng lượng lành mạnh:</strong>{' '}
                        Giàu kali, vitamin B6, vitamin C và chất xơ prebiotic hỗ trợ miễn dịch, tiêu hóa, tim mạch và thể lực bền bỉ.
                      </p>
                    </>
                  )}
                </div>
              ) : isMangoBar ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Real Ripe Mango &mdash; Smooth, Chewy, Grab-and-Go Bar
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          On-the-Go Convenience:
                        </strong>{' '}
                        Crafted from 95% sun-ripened mango blended and gently pressed into individually wrapped 15 g or 30 g fruit bars for effortless portion control.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Wholesome Tropical Flavor:</strong>{' '}
                        Naturally rich in soluble and insoluble fiber, vitamins A and C, and antioxidants with bright tangy-sweet mango taste.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Xoài Chín Thật &mdash; Thanh Dẻo Mềm Tiện Lợi
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Tiện lợi mang theo:
                        </strong>{' '}
                        Chế biến từ 95% xoài chín nghiền ép thành từng thanh 15g hoặc 30g đóng gói riêng lẻ chống ẩm, dễ kiểm soát khẩu phần.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Vị nhiệt đới thuần khiết:</strong>{' '}
                        Giàu chất xơ hòa tan &amp; không hòa tan, vitamin A, C và chất chống oxy hóa tự nhiên với vị chua ngọt hài hòa.
                      </p>
                    </>
                  )}
                </div>
              ) : isPassionFruitBar ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        93.3% Real Passion Fruit &mdash; Tangy, Aromatic, Grab-and-Go Bar
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          On-the-Go Convenience:
                        </strong>{' '}
                        Finely blended and gently pressed into compact individually wrapped fruit bars (15 g or 30 g) for effortless portion control and portability.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Nutrient-Dense Wellness:</strong>{' '}
                        Naturally rich in dietary fiber, Vitamin C, and antioxidants supporting digestion, immunity, eyes, skin, and liver health.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        93,3% Chanh Dây Tươi &mdash; Thanh Dẻo Mềm Chua Ngọt Thanh Mát
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Tiện lợi mang theo:
                        </strong>{' '}
                        Chế biến từ 93,3% chanh dây tươi nghiền mịn và ép thành từng thanh 15g hoặc 30g đóng gói riêng lẻ chống ẩm, dễ kiểm soát khẩu phần.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Dinh dưỡng tự nhiên:</strong>{' '}
                        Giàu chất xơ, vitamin C và chất chống oxy hóa hỗ trợ tiêu hóa, tăng miễn dịch và bảo vệ mắt, làn da, gan.
                      </p>
                    </>
                  )}
                </div>
              ) : isGuavaBar ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Real Tropical Guava &mdash; Chewy, Vitamin C&ndash;Rich Fruit Bar
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          On-the-Go Convenience:
                        </strong>{' '}
                        Crafted from 95% real guava blended and gently pressed into compact individually wrapped 15 g or 30 g bars for effortless portion control.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Everyday Wellness:</strong>{' '}
                        Naturally rich in Vitamin C, polyphenols, carotenoids, and dietary fiber supporting immunity, skin elasticity, digestion, and natural energy.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Ổi Tươi Nhiệt Đới &mdash; Thanh Dẻo Mềm Giàu Vitamin C
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Tiện lợi mang theo:
                        </strong>{' '}
                        Chế biến từ 95% ổi tươi nghiền mịn và ép thành từng thanh 15g hoặc 30g đóng gói riêng lẻ chống ẩm, dễ kiểm soát khẩu phần.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Dinh dưỡng mỗi ngày:</strong>{' '}
                        Giàu vitamin C, polyphenol, carotenoid và chất xơ giúp tăng đề kháng, hỗ trợ tổng hợp collagen, tiêu hóa và cung cấp năng lượng tự nhiên.
                      </p>
                    </>
                  )}
                </div>
              ) : isRedDragonBar ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        99.9% Real Red Dragon Fruit &mdash; Soft, Seed-Crunched Fruit Bar
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Pure Fruit Craft:
                        </strong>{' '}
                        Made from 99.9% blended and gently pressed red dragon fruit flesh keeping the tiny natural seeds, vivid color, and light tropical sweetness intact.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Heart &amp; Gut Wellness:</strong>{' '}
                        Naturally rich in betalains, omega-3 &amp; omega-9 fatty acids, dietary fiber, and prebiotics in convenient individually wrapped 15 g or 30 g bars.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        99,9% Thịt Thanh Long Đỏ &mdash; Thanh Dẻo Mềm Giòn Hạt Tự Nhiên
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Trọn vị nguyên bản:
                        </strong>{' '}
                        Làm từ 99,9% thịt thanh long đỏ nghiền ép nhẹ, giữ trọn sắc tím đỏ rực rỡ, hạt nhỏ giòn nhẹ và vị ngọt thanh tươi mát.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Tốt cho tim mạch &amp; tiêu hóa:</strong>{' '}
                        Giàu betalain, omega-3 &amp; omega-9, chất xơ và prebiotic trong từng thanh 15g hoặc 30g đóng gói riêng tiện lợi.
                      </p>
                    </>
                  )}
                </div>
              ) : isPapayaBar ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Real Ripe Papaya &mdash; Soft, Chewy Tropical Fruit Bar
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          On-the-Go Convenience:
                        </strong>{' '}
                        Crafted from 95% ripe papaya blended and gently pressed into vibrant coral-orange 15 g or 30 g individually wrapped bars.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Wholesome Nutrition:</strong>{' '}
                        Naturally rich in vitamins A and C, potassium, lycopene, and papain supporting vision, immunity, digestion, and inflammation balance.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Đu Đủ Chín &mdash; Thanh Dẻo Mềm Ngọt Dịu Tự Nhiên
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Tiện lợi mang theo:
                        </strong>{' '}
                        Làm từ 95% đu đủ chín nghiền ép nhẹ thành từng thanh cam đỏ bắt mắt 15g hoặc 30g đóng gói riêng lẻ chống ẩm.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Dinh dưỡng mỗi ngày:</strong>{' '}
                        Giàu vitamin A, C, kali, lycopene và enzyme papain hỗ trợ thị lực, miễn dịch, tiêu hóa và giảm viêm tự nhiên.
                      </p>
                    </>
                  )}
                </div>
              ) : isJackfruitBar ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Real Golden Jackfruit &mdash; Aromatic, Chewy Fruit Bar
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          On-the-Go Convenience:
                        </strong>{' '}
                        Made from 95% sun-ripened jackfruit gently pressed into vibrant golden-orange 15 g or 30 g individually wrapped bars with no sulfites.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Wholesome Benefits:</strong>{' '}
                        Naturally rich in potassium, dietary fiber, Vitamin C, flavonoids, and lignans supporting heart, digestive, and anti-inflammatory wellness.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Mít Chín Vàng Óng &mdash; Thanh Dẻo Mềm Thơm Lừng Tự Nhiên
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Tiện lợi mang theo:
                        </strong>{' '}
                        Làm từ 95% mít chín nghiền ép nhẹ thành từng thanh vàng óng 15g hoặc 30g đóng gói riêng lẻ chống ẩm, không chất tẩy màu.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Dinh dưỡng mỗi ngày:</strong>{' '}
                        Giàu kali, chất xơ, vitamin C, flavonoid và lignan hỗ trợ tim mạch, tiêu hóa và giảm viêm tự nhiên.
                      </p>
                    </>
                  )}
                </div>
              ) : isPineappleBar ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Real Ripe Pineapple &mdash; Golden, Sweet-Tart Fruit Bar
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          On-the-Go Convenience:
                        </strong>{' '}
                        Crafted from 95% sun-ripened pineapple blended and gently pressed into golden-amber 15 g or 30 g individually wrapped bars.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Bromelain-Rich Wellness:</strong>{' '}
                        Naturally packed with Vitamin C, manganese, and bromelain supporting digestion, tissue recovery, and anti-inflammatory balance.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        95% Dứa Chín Tự Nhiên &mdash; Thanh Dẻo Mềm Chua Ngọt Hài Hòa
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">
                          Tiện lợi mang theo:
                        </strong>{' '}
                        Làm từ 95% dứa chín nghiền ép nhẹ thành từng thanh vàng hổ phách 15g hoặc 30g đóng gói riêng lẻ chống ẩm.
                      </p>
                      <p>
                        <strong className="text-[#1A261B]">Dinh dưỡng mỗi ngày:</strong>{' '}
                        Giàu vitamin C, mangan và enzyme bromelain hỗ trợ tiêu hóa đạm, phục hồi mô và kháng viêm tự nhiên.
                      </p>
                    </>
                  )}
                </div>
              ) : isSoftDriedPineapple ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        The intense soul of the pineapple.
                      </p>
                      <p>
                        This trending tropical dried fruit is rapidly rising to become a top-selling bestseller in the global market. Its high consumer familiarity makes it an instantly approachable and universally loved choice. Processed using advanced low-temperature heat pump drying technology, every single slice perfectly retains the natural characteristics, rich aroma, and vibrant flavor of the fresh fruit.
                      </p>
                      <p>
                        Soft Dried Pineapple Less Sugar offers a delicately lighter sweetness that preserves the fruit&rsquo;s natural flavor. This best-selling dried tropical pineapple maintains its vibrant color, tender texture, and balanced taste - capturing the pure essence of premium soft dried honey pineapple.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Linh hồn đậm đà của trái thơm.
                      </p>
                      <p>
                        Dòng trái cây sấy nhiệt đới đang vươn lên nhanh chóng trở thành sản phẩm bán chạy hàng đầu trên thị trường quốc tế. Được chế biến bằng công nghệ sấy bơm nhiệt nhiệt độ thấp tiên tiến, từng lát thơm lưu giữ trọn vẹn đặc tính tự nhiên, hương thơm nồng nàn và hương vị tươi ngon của trái chín.
                      </p>
                      <p>
                        Thơm sấy dẻo ít đường mang lại vị ngọt thanh nhẹ tinh tế giúp bảo toàn hương vị tự nhiên của trái thơm mật cao cấp, giữ trọn sắc vàng rực rỡ và độ dẻo mềm hài hòa.
                      </p>
                    </>
                  )}
                </div>
              ) : isSoftDriedPassion ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        The timeless signature that started our tropical journey.
                      </p>
                      <p>
                        Soft Dried Passion Fruit is one of our very first products and remains our ultimate signature product, deeply loved by both domestic and international markets. Featuring an optimal tender, chewy texture and a naturally gentle flavor, this innovative snack is highly favored by those seeking a unique, premium tropical dried fruit experience.
                      </p>
                      <p>
                        Our passion fruit is sourced directly from the Central Highlands of Vietnam, where the climate and soil conditions are ideally suited for this tropical fruit. Vietnamese passion fruit is globally favored for its rich flavor and high nutrients. Through careful processing and advanced low-temperature drying technology, we generate a tender, chewy texture that preserves the fruit&apos;s natural characteristics to the highest degree.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Dấu ấn vượt thời gian khởi đầu hành trình trái cây nhiệt đới.
                      </p>
                      <p>
                        Chanh dây sấy dẻo là một trong những sản phẩm đầu tiên và vẫn là sản phẩm biểu tượng đặc trưng của chúng tôi, được đông đảo khách hàng trong nước và quốc tế yêu thích. Sở hữu kết cấu dẻo mềm tối ưu cùng hương vị dịu nhẹ tự nhiên, món ăn vặt sáng tạo này rất được ưa chuộng bởi những ai tìm kiếm trải nghiệm trái cây nhiệt đới sấy dẻo độc đáo và cao cấp.
                      </p>
                      <p>
                        Nguồn chanh dây được tuyển chọn trực tiếp từ vùng cao nguyên Tây Nguyên Việt Nam — nơi có khí hậu và thổ nhưỡng lý tưởng cho loại trái cây nhiệt đới này. Chanh dây Việt Nam được thị trường toàn cầu ưa chuộng nhờ hương vị đậm đà và hàm lượng dưỡng chất dồi dào. Qua quy trình chế biến tỉ mỉ cùng công nghệ sấy nhiệt độ thấp tiên tiến, chúng tôi tạo nên kết cấu dẻo mềm giúp lưu giữ tối đa các đặc tính tự nhiên của trái cây.
                      </p>
                    </>
                  )}
                </div>
              ) : isSoftDriedPinkGuava ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Vibrant Pink Guava: The Ultimate Vitamin C Superfruit
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Top-tier Vitamin C content:
                          </strong>{' '}
                          Far surpassing oranges and lemons.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Distinctive flavor profile:
                          </strong>{' '}
                          A subtle tartness with a signature sweet aftertaste once dried and concentrated.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Visual Appeal:</strong>{' '}
                          The natural pink flesh adds a charming and appealing look that instantly stimulates the appetite.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Market novelty:</strong>{' '}
                          An exciting new flavor that sparks high curiosity in the EU and US markets.
                        </li>
                      </ul>
                      <p>
                        <strong className="text-[#315C32]">
                          Premium Dried Pink Guava
                        </strong>{' '}
                        boasts a Vitamin C content that tops the charts (far exceeding oranges and lemons), this tropical dried guava features a unique flavor profile with a subtle tartness followed by a characteristic sweet aftertaste once concentrated through drying. The natural pink hue of the inner flesh is highly appealing and charming, effortlessly stimulating the appetite. This exotic fruit offers a refreshing novelty that is bound to spark curiosity in the EU and US markets.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Ổi hồng rực rỡ: Siêu trái cây Vitamin C tối ưu
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Hàm lượng Vitamin C hàng đầu:
                          </strong>{' '}
                          Vượt trội so với cam và chanh.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Hồ sơ hương vị đặc trưng:
                          </strong>{' '}
                          Vị chua thanh nhẹ cùng hậu ngọt đặc trưng sau khi sấy cô đặc.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Sức hút thị giác:</strong>{' '}
                          Phần ruột hồng tự nhiên mang lại diện mạo cuốn hút, kích thích vị giác ngay từ ánh nhìn đầu tiên.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Sự mới mẻ trên thị trường:</strong>{' '}
                          Hương vị mới lạ đầy hấp dẫn tại các thị trường EU và Mỹ.
                        </li>
                      </ul>
                      <p>
                        <strong className="text-[#315C32]">
                          Ổi hồng sấy dẻo cao cấp
                        </strong>{' '}
                        sở hữu hàm lượng Vitamin C đứng đầu bảng, kết hợp vị chua dịu cùng hậu ngọt đặc trưng sau khi sấy cô đặc và sắc hồng tự nhiên bắt mắt, mang lại trải nghiệm trái cây nhiệt đới mới mẻ đầy thu hút.
                      </p>
                    </>
                  )}
                </div>
              ) : isSoftDriedOrange ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        More than Fruit &mdash; An Intensified Orange Experience
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Premium Navel Source:
                          </strong>{' '}
                          Manufactured from imported fresh Navel oranges.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Subconscious Visual Appeal:
                          </strong>{' '}
                          A universally familiar fruit featuring a naturally vibrant color that instantly attracts buyers.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Concentrated Nutrients:
                          </strong>{' '}
                          Gently dehydrated to lock in intense citrus flavors and essential nutrients per slice.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            100% Edible with Peel:
                          </strong>{' '}
                          Optimally cured to eliminate bitterness, making the entire slice&mdash;pulp and peel&mdash;fully edible.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Versatile Culinary Application:
                          </strong>{' '}
                          Ideal for premium chocolate dipping, gourmet pastry decoration, or artisanal mixology.
                        </li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Hơn cả trái cây &mdash; Trải nghiệm cam cô đặc trọn vị
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Nguồn cam Navel cao cấp:
                          </strong>{' '}
                          Chế biến từ cam Navel tươi nhập khẩu tuyển chọn.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Sức hút thị giác tự nhiên:
                          </strong>{' '}
                          Loại quả quen thuộc trên toàn cầu với sắc cam rực rỡ tự nhiên tạo ấn tượng ngay lập tức.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Dưỡng chất cô đặc:
                          </strong>{' '}
                          Sấy nhẹ nhàng để khóa trọn hương vị cam đậm đà và dưỡng chất thiết yếu trong từng lát.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Ăn được 100% cả vỏ:
                          </strong>{' '}
                          Quy trình xử lý tối ưu giúp loại bỏ hoàn toàn vị đắng, thưởng thức trọn vẹn cả phần ruột và vỏ cam.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Ứng dụng ẩm thực đa năng:
                          </strong>{' '}
                          Lý tưởng để nhúng sô-cô-la cao cấp, trang trí bánh ngọt hoặc pha chế trà và cocktail thủ công.
                        </li>
                      </ul>
                    </>
                  )}
                </div>
              ) : isSoftDriedPapaya ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Tree-ripened, juicy, and naturally sweet.
                      </p>
                      <p>
                        Soft Dried Papaya is one of our best-selling products. This premium snack features a tender, melt-in-your-mouth texture with zero fibrous feel. Because the fruit is harvested at peak ripeness in rich tropical regions, it offers a beautifully balanced flavor that appeals to all age groups and consumers across global markets.
                      </p>
                      <p>
                        From premium toppings for ice cream, pastries, and biscuits to nutrient-rich blends for breakfast cereals, yogurt, and tea infusions, our dried fruits can be cut into suitable sizes to fit your exact needs.
                      </p>
                      <p>
                        Furthermore, our tropical dried papaya serves as an excellent ingredient for further food processing - perfect for coating or enrobing with chocolate, matcha, or ube, utilizing as a flavorful praline filling, or developing into entirely new applications.
                      </p>
                      <p>
                        To support your market expansion, we provide bulk wholesale and custom private-label OEM solutions tailored to your business needs, as well as retail-ready bags for distribution partners.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Chín cây, mọng nước và ngọt dịu tự nhiên.
                      </p>
                      <p>
                        Đu đủ sấy dẻo là một trong những sản phẩm bán chạy nhất của chúng tôi. Sản phẩm cao cấp này sở hữu kết cấu mềm dẻo tan nhẹ trong miệng và hoàn toàn không bị xơ. Nhờ trái cây được thu hoạch khi đạt độ chín tối ưu tại các vùng trồng nhiệt đới màu mỡ, sản phẩm mang đến hương vị cân bằng hài hòa chinh phục mọi lứa tuổi và thị trường quốc tế.
                      </p>
                      <p>
                        Từ topping cao cấp cho kem, bánh ngọt và bánh quy đến nguyên liệu giàu dinh dưỡng phối trộn cùng ngũ cốc ăn sáng, sữa chua và trà thảo mộc, sản phẩm có thể cắt theo kích thước phù hợp đúng nhu cầu của bạn.
                      </p>
                      <p>
                        Ngoài ra, đu đủ sấy dẻo còn là nguyên liệu tuyệt vời cho chế biến thực phẩm tiếp theo &mdash; lý tưởng để phủ sô-cô-la, matcha hoặc khoai môn (ube), làm nhân praline đậm vị hoặc phát triển nhiều ứng dụng mới.
                      </p>
                      <p>
                        Để đồng hành mở rộng thị trường cùng đối tác, chúng tôi cung cấp bán sỉ số lượng lớn, giải pháp gia công OEM nhãn hàng riêng và đóng gói túi bán lẻ hoàn chỉnh.
                      </p>
                    </>
                  )}
                </div>
              ) : isSoftDriedJackfruit ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        A Fragrant Gift from Heritage Gardens
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Unique Aroma &amp; High Appeal:
                          </strong>{' '}
                          Features an unmistakable, rich fragrance and distinct flavor that drives exceptionally high consumer approval worldwide.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Trending Plant-Based Meat Alternative:
                          </strong>{' '}
                          Highly searched by international buyers as a premium, wholesome plant-based meat alternative in Western markets.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Premium Chewy Texture:
                          </strong>{' '}
                          Each golden, perfectly chewy slice delivers an authentic tropical taste, adding premium value to your snack portfolio.
                        </li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Món quà thơm lừng từ những khu vườn di sản
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Hương thơm độc đáo &amp; sức hút cao:
                          </strong>{' '}
                          Sở hữu hương thơm đặc trưng đậm đà và vị ngọt hài hòa chinh phục đông đảo người tiêu dùng trên toàn cầu.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Xu hướng nguyên liệu thực vật thay thế thịt:
                          </strong>{' '}
                          Được đông đảo nhà mua hàng quốc tế tìm kiếm như nguồn nguyên liệu thực vật thuần tự nhiên cao cấp tại thị trường phương Tây.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Kết cấu dẻo mềm vàng ươm:
                          </strong>{' '}
                          Từng lát mít vàng óng dẻo thơm hoàn hảo mang trọn hương vị nhiệt đới đích thực, gia tăng giá trị cho danh mục sản phẩm.
                        </li>
                      </ul>
                    </>
                  )}
                </div>
              ) : isSoftDriedPomeloPassion ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Zesty Pomelo Peel Meets Tangy Passion Fruit
                      </p>
                      <p>
                        Crafted from Vietnamese pomelo peel (87.7%) infused with real passion fruit juice using advanced drying technology developed from a VLIR-UOS (Belgium) funded research collaboration, delivering a tender chewy bite rich in dietary fiber, pectin, naringin polyphenols, and bright tropical citrus aroma.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Vỏ bưởi the mát hòa quyện chanh dây chua thanh
                      </p>
                      <p>
                        Chế biến từ 87,7% vỏ bưởi Việt Nam tuyển chọn kết hợp nước ép chanh dây tự nhiên bằng công nghệ sấy phát triển từ dự án nghiên cứu hợp tác VLIR-UOS (Bỉ), mang lại độ dẻo mềm dễ ăn, giàu chất xơ, pectin, polyphenol naringin và hương thơm nhiệt đới sảng khoái.
                      </p>
                    </>
                  )}
                </div>
              ) : isSoftDriedPomelo ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        One Bite to Believe, Too Good to Forget
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Asian &amp; Global Appeal:
                          </strong>{' '}
                          An enticing, culturally rich snack beloved by Asian consumers and adventurous European foodies.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            A Surprisingly Addictive Trial:
                          </strong>{' '}
                          A unique treat that turns skeptical first-timers into loyal, lifelong fans upon tasting.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Zesty &amp; Refreshing Essential Oils:
                          </strong>{' '}
                          Packed with natural essential oils that deliver a signature, invigoratingly cool sensation.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Fiber-Rich Functional Snack:
                          </strong>{' '}
                          Loaded with dietary fiber for healthy digestion.
                        </li>
                      </ul>
                      <p>
                        For centuries, pomelo peel has been valued in traditional medicine and widely used as an ingredient in vegetarian cuisine. Le Trung Thien is proud to be one of the few producers in Vietnam manufacturing Soft Dried Pomelo Peel through a special processing method developed in collaboration with a VLIR-UOS (Belgium) funded research project. This innovative method creates a natural product with a pleasantly tangy-sweet flavor and refreshing citrus aroma. With its distinctive taste and recognized health benefits, Soft Dried Pomelo Peel is a remarkable and valuable addition to any premium product line.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Một miếng là tin, quá ngon để quên
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Sức hút tại châu Á và toàn cầu:
                          </strong>{' '}
                          Món ăn vặt giàu bản sắc được người tiêu dùng châu Á và những thực khách châu Âu yêu thích khám phá ẩm thực đặc biệt ưa chuộng.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Trải nghiệm thử là mê:
                          </strong>{' '}
                          Hương vị độc đáo khiến cả những người lần đầu nếm thử đầy tò mò nhanh chóng trở thành khách hàng trung thành.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Tinh dầu thanh mát sảng khoái:
                          </strong>{' '}
                          Giàu tinh dầu vỏ bưởi tự nhiên mang lại cảm giác the mát, dễ chịu đặc trưng.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Món ăn vặt giàu chất xơ:
                          </strong>{' '}
                          Nguồn chất xơ thực phẩm dồi dào hỗ trợ tiêu hóa khỏe mạnh.
                        </li>
                      </ul>
                      <p>
                        Trong nhiều thế kỷ, vỏ bưởi đã được trân trọng trong y học cổ truyền và được sử dụng rộng rãi như nguyên liệu trong ẩm thực chay. Lê Trung Thiên tự hào là một trong số ít đơn vị tại Việt Nam sản xuất Vỏ bưởi sấy dẻo bằng phương pháp chế biến đặc biệt được phát triển trong dự án nghiên cứu hợp tác tài trợ bởi VLIR-UOS (Bỉ). Phương pháp sáng tạo này tạo nên sản phẩm tự nhiên với hương vị chua ngọt dễ chịu và mùi thơm cam chanh tươi mát, trở thành điểm nhấn giá trị cho mọi danh mục sản phẩm cao cấp.
                      </p>
                    </>
                  )}
                </div>
              ) : isSoftDriedMix ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <p>
                      &ldquo;Mix&rdquo; Soft Dried Fruit is a dynamic medley of tropical favorites including mango, jackfruit, pineapple, passion fruit, and papaya. Each piece contributes its own sweetness, fragrance, and texture, creating a lively blend that excites the senses. Bursting with natural goodness and variety, this mix offers a joyful snacking experience for those who love diversity and the vibrant taste of the tropics.
                    </p>
                  ) : (
                    <p>
                      Trái cây sấy dẻo Mix là sự kết hợp sống động của những loại trái cây nhiệt đới được yêu thích nhất gồm xoài, mít, thơm, chanh dây và đu đủ. Mỗi lát quả góp phần tạo nên vị ngọt dịu, hương thơm quyến rũ và kết cấu dẻo mềm riêng biệt, hòa quyện thành một tổng thể hài hòa đánh thức mọi giác quan. Tràn đầy dưỡng chất tự nhiên và sự phong phú, sản phẩm mang lại trải nghiệm thưởng thức thú vị cho những ai yêu thích sự đa dạng và hương vị nhiệt đới rực rỡ.
                    </p>
                  )}
                </div>
              ) : isSoftDriedSoursop ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Lightly Sweetened. Unmistakably Exotic
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Anticancer Reputation:
                          </strong>{' '}
                          Widely celebrated as a powerful &ldquo;anticancer&rdquo; superfruit with exceptional wellness benefits.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Balanced Flavor:
                          </strong>{' '}
                          Lightly sweetened to balance and enhance the soursop&rsquo;s naturally exotic, captivating taste.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Luxury Choice:
                          </strong>{' '}
                          A premium, high-end snack of unmistakable taste.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            B2B &amp; OEM Ready:
                          </strong>{' '}
                          Flexible bulk supply and private label certified by BRC, ISO 22000, Kosher, Halal, Smeta, FDA.
                        </li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Ngọt thanh dịu nhẹ. Đậm đà bản sắc nhiệt đới
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Danh tiếng siêu trái cây:
                          </strong>{' '}
                          Được đánh giá cao như loại siêu trái cây giàu hoạt chất tự nhiên mang lại nhiều lợi ích sức khỏe vượt trội.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Hương vị cân bằng hài hòa:
                          </strong>{' '}
                          Ngọt dịu nhẹ giúp tôn lên hương vị nhiệt đới đặc trưng và lôi cuốn của mãng cầu xiêm.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Lựa chọn cao cấp:
                          </strong>{' '}
                          Món ăn vặt thượng hạng với dấu ấn hương vị khó nhầm lẫn.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Sẵn sàng cho B2B &amp; OEM:
                          </strong>{' '}
                          Nguồn hàng sỉ linh hoạt và gia công nhãn riêng đạt chuẩn BRC, ISO 22000, Kosher, Halal, SMETA, FDA.
                        </li>
                      </ul>
                    </>
                  )}
                </div>
              ) : isSoftDriedRedDragon ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Intensely Red. Naturally Bold. Purely Fruit
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Intense Color &amp; Flavor:
                          </strong>{' '}
                          Bolder taste than the white variety with a stunning, naturally vibrant magenta hue.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            100% Pure &amp; Concentrated:
                          </strong>{' '}
                          Made from fresh red-fleshed dragon fruit with no added sugar or artificial additives.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Functional Crunch:
                          </strong>{' '}
                          Tiny seeds provide an engaging texture packed with essential fatty acids and fiber.
                        </li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Sắc đỏ rực rỡ. Đậm vị tự nhiên. Thuần khiết 100% trái cây
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">
                            Màu sắc &amp; hương vị đậm đà:
                          </strong>{' '}
                          Vị đậm hơn giống ruột trắng cùng sắc đỏ tím rực rỡ hoàn toàn tự nhiên.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            100% thuần khiết &amp; cô đặc:
                          </strong>{' '}
                          Chế biến từ thanh long ruột đỏ tươi, không thêm đường hay phụ gia tạo ngọt.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">
                            Kết cấu giòn nhẹ giàu dinh dưỡng:
                          </strong>{' '}
                          Hạt nhỏ li ti tạo độ giòn thú vị, giàu axit béo thiết yếu và chất xơ.
                        </li>
                      </ul>
                    </>
                  )}
                </div>
              ) : isSoftDriedWhiteDragon ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Concentrated by Nature, Unsweetened by Choice!
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">No Added Sugar:</strong>{' '}
                          All-Natural Soft Dried White Dragon Fruit with zero artificial additives.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Concentrated Essence:</strong>{' '}
                          Highly concentrated nutrient profile with a drying yield of less than 10%.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Born from Contrast:</strong>{' '}
                          The oasis effect of arid terroirs&mdash;remarkably juicy and refreshingly cool fruit from sun-drenched regions.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Functional Crunch:</strong>{' '}
                          Countless tiny seeds provide dietary fiber and essential fatty acids with a delightful crunch.
                        </li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        Cô đặc bởi Thiên nhiên, Không đường theo Lựa chọn!
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">Không thêm đường:</strong>{' '}
                          Thanh long ruột trắng sấy dẻo thuần tự nhiên, hoàn toàn không phụ gia nhân tạo.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Tinh túy cô đặc:</strong>{' '}
                          Hồ sơ dưỡng chất cô đặc cao cấp với tỷ lệ thu hồi dưới 10%.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Kết tinh từ sự tương phản:</strong>{' '}
                          Hiệu ứng ốc đảo từ vùng đất nắng gió mang đến hương vị mọng nước, thanh mát.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Độ giòn giàu dưỡng chất:</strong>{' '}
                          Hạt nhỏ li ti tạo độ giòn nhẹ thú vị cùng nguồn chất xơ và axit béo thiết yếu.
                        </li>
                      </ul>
                    </>
                  )}
                </div>
              ) : isCrispyCoconutChips ? (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {lang === 'en' ? (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        100% Oil-Free Baked. Light Crunch &amp; Pure Coconut Richness
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">Oil-Free Drying:</strong>{' '}
                          Prepared with a special drying process instead of deep-frying or vacuum-frying.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">92.2% Coconut Flesh:</strong>{' '}
                          Delivers rich tropical aroma, nutty sweetness, natural MCTs, and dietary fiber.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Versatile Crunch:</strong>{' '}
                          Ready-to-eat snack or topping for yogurt, ice cream, cereals, salads, and trail mixes.
                        </li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold italic text-[#315C32]">
                        100% Không chiên dầu. Giòn rụm thanh nhẹ &amp; Béo bùi tự nhiên
                      </p>
                      <ul className="space-y-2 list-disc pl-5">
                        <li>
                          <strong className="text-[#1A261B]">Không chiên dầu:</strong>{' '}
                          Chế biến theo quy trình sấy đặc biệt thay cho chiên ngập dầu hoặc chiên chân không.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">92,2% thịt quả dừa tươi:</strong>{' '}
                          Hương dừa thơm béo tự nhiên, giàu chất béo MCT lành mạnh và chất xơ thực phẩm.
                        </li>
                        <li>
                          <strong className="text-[#1A261B]">Đa dụng giòn ngon:</strong>{' '}
                          Ăn liền tiện lợi hoặc dùng làm topping cho sữa chua, kem, ngũ cốc, salad và hạt dinh dưỡng.
                        </li>
                      </ul>
                    </>
                  )}
                </div>
              ) : (
                <div className="mt-4 space-y-3 text-base text-[#465548] leading-relaxed">
                  {displayProduct.fullDescription
                    .split(/\n+/)
                    .filter((line) => line.trim())
                    .map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                </div>
              )}
            </div>

            {isSoftDriedMango ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED MANGO | LOW SUGAR DRIED MANGO | TROPICAL DRIED MANGO
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16–25 &deg;C; 12 months when stored at 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        XOÀI SẤY DẺO | XOÀI SẤY DẺO ÍT ĐƯỜNG | XOÀI SẤY DẺO NHIỆT ĐỚI
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16–25 &deg;C; 12 tháng khi bảo quản ở 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedUnsweetenedMango ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED UNSWEETENED MANGO
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Fresh mango flesh (100%), and antioxidant (sodium metabisulfite &ndash; INS 223) is optional. No added refined sugar.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16–25 &deg;C; 12 months when stored at 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        XOÀI SẤY DẺO KHÔNG ĐƯỜNG
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Thịt quả xoài tươi (100%), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223, tùy chọn). Không thêm đường tinh luyện.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16–25 &deg;C; 12 tháng khi bảo quản ở 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedUnsweetenedBanana ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED BANANA (NO ADDED SUGAR)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Fresh ripe banana (99.9%&ndash;100%), antioxidant (sodium metabisulfite &ndash; INS 223, optional). No added sugar.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        CHUỐI SẤY DẺO KHÔNG ĐƯỜNG
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Chuối chín tươi (99,9%&ndash;100%), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223, tùy chọn). Hoàn toàn không thêm đường.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isMangoBar ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        MANGO BAR
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Mango (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THANH XOÀI SẤY DẺO (MANGO BAR)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Xoài (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isPassionFruitBar ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        PASSION FRUIT BAR
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Passion fruit (93.3%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THANH CHANH DÂY SẤY DẺO (PASSION FRUIT BAR)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Chanh dây (93,3%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isGuavaBar ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        GUAVA BAR
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Guava (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THANH ỔI SẤY DẺO (GUAVA BAR)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Ổi (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isRedDragonBar ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        RED DRAGON FRUIT BAR
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Red dragon fruit flesh (99.9%), antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THANH THANH LONG ĐỎ SẤY DẺO (RED DRAGON FRUIT BAR)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Thịt thanh long đỏ (99,9%), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isPapayaBar ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        PAPAYA BAR
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Papaya (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THANH ĐU ĐỦ SẤY DẺO (PAPAYA BAR)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Đu đủ (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isJackfruitBar ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        JACKFRUIT BAR
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Jackfruit (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THANH MÍT SẤY DẺO (JACKFRUIT BAR)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Mít (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid &ndash; INS 330).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isPineappleBar ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        PINEAPPLE BAR
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Pineapple (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16&ndash;25 &deg;C; 12 months when stored at 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THANH DỨA SẤY DẺO (PINEAPPLE BAR)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Dứa (95%), đường (đường tinh luyện và dextrose monohydrate), chất điều chỉnh độ axit (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16&ndash;25 &deg;C; 12 tháng khi bảo quản ở 25&ndash;30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedPineapple ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED PINEAPPLE LESS SUGAR
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Pineapple (97%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16–25 &deg;C; 12 months when stored at 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THƠM SẤY DẺO ÍT ĐƯỜNG
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Thơm (97%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16–25 &deg;C; 12 tháng khi bảo quản ở 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedPassion ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED PASSION FRUIT (SLICES)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Passion fruit (93.3%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid - INS 330), and antioxidant (sodium metabisulfite - INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          <li>18 months when stored at 16–25 &deg;C</li>
                          <li>12 months when stored at 25–30 &deg;C</li>
                        </ul>
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        CHANH DÂY SẤY DẺO (DẠNG LÁT)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Chanh dây (93,3%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid - INS 330), chất chống oxy hóa (sodium metabisulfite - INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          <li>18 tháng khi bảo quản ở 16–25 &deg;C</li>
                          <li>12 tháng khi bảo quản ở 25–30 &deg;C</li>
                        </ul>
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedPinkGuava ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED PINK GUAVA
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Pink guava (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          <li>18 months when stored at 16–25 &deg;C</li>
                          <li>12 months when stored at 25–30 &deg;C</li>
                        </ul>
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        ỔI HỒNG SẤY DẺO
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Ổi hồng (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          <li>18 tháng khi bảo quản ở 16–25 &deg;C</li>
                          <li>12 tháng khi bảo quản ở 25–30 &deg;C</li>
                        </ul>
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedOrange ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED ORANGE SLICES | Premium Soft Dried Navel Orange Slices
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Orange (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16–25 &deg;C; 12 months when stored at 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong>{' '}
                        Fresh oranges imported from Australia, made in Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        CAM SẤY DẺO (DẠNG LÁT) | Cam Navel Sấy Dẻo Cao Cấp
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Cam (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16–25 &deg;C; 12 tháng khi bảo quản ở 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong>{' '}
                        Cam tươi nhập khẩu từ Úc, sản xuất tại Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedPapaya ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED PAPAYA
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Papaya (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16–25 &deg;C; 12 months when stored at 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        ĐU ĐỦ SẤY DẺO
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Đu đủ (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16–25 &deg;C; 12 tháng khi bảo quản ở 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedJackfruit ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED JACKFRUIT
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Jackfruit (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16–25 &deg;C; 12 months when stored at 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        MÍT SẤY DẺO
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Mít (95%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16–25 &deg;C; 12 tháng khi bảo quản ở 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedPomeloPassion ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED POMELO PEEL WITH PASSION FRUIT
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Pomelo peel (87.7%), passion fruit juice, sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16–25 &deg;C; 12 months when stored at 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        VỎ BƯỞI SẤY DẺO VỊ CHANH DÂY
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Vỏ bưởi (87,7%), nước ép chanh dây, đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16–25 &deg;C; 12 tháng khi bảo quản ở 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedPomelo ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED POMELO PEEL | PREMIUM DEHYDRATED POMELO PEEL
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Pomelo peel (87.7%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          <li>18 months when stored at 16–25 &deg;C</li>
                          <li>12 months when stored at 25–30 &deg;C</li>
                        </ul>
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        VỎ BƯỞI SẤY DẺO | VỎ BƯỞI SẤY DẺO CAO CẤP
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Vỏ bưởi (87,7%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          <li>18 tháng khi bảo quản ở 16–25 &deg;C</li>
                          <li>12 tháng khi bảo quản ở 25–30 &deg;C</li>
                        </ul>
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedMix ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        &ldquo;MIX&rdquo; SOFT DRIED FRUITS
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Mango (18.6%), Jackfruit (18.9%), Pineapple (18.0%), Passion fruit (18.7%), Papaya (18.9%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16–25 &deg;C; 12 months when stored at 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        TRÁI CÂY SẤY DẺO MIX
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Xoài (18,6%), Mít (18,9%), Thơm (18,0%), Chanh dây (18,7%), Đu đủ (18,9%), đường (bao gồm đường trắng và dextrose monohydrate), chất điều chỉnh độ acid (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16–25 &deg;C; 12 tháng khi bảo quản ở 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedSoursop ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        SOFT DRIED SOURSOP | GRAVIOLA
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Soursop (95.7%), sugar (including white sugar and dextrose monohydrate), salt, acidity regulator (citric acid &ndash; INS 330), and antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          <li>18 months when stored at 16–25 &deg;C</li>
                          <li>12 months when stored at 25–30 &deg;C</li>
                        </ul>
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        MÃNG CẦU XIÊM SẤY DẺO | GRAVIOLA
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Mãng cầu xiêm (95,7%), đường (bao gồm đường trắng và dextrose monohydrate), muối, chất điều chỉnh độ acid (citric acid &ndash; INS 330), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          <li>18 tháng khi bảo quản ở 16–25 &deg;C</li>
                          <li>12 tháng khi bảo quản ở 25–30 &deg;C</li>
                        </ul>
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedRedDragon ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        NATURAL DRIED RED DRAGON FRUIT - NO ADDED SUGAR
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Red dragon fruit flesh (100%), and antioxidant (sodium metabisulfite &ndash; INS 223) is optional.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life:</strong>{' '}
                        18 months when stored at 16–25 &deg;C; 12 months when stored at 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Storage Conditions:</strong>{' '}
                        Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THANH LONG RUỘT ĐỎ SẤY DẺO TỰ NHIÊN - KHÔNG THÊM ĐƯỜNG
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Thịt quả thanh long ruột đỏ (100%), chất chống oxy hóa (sodium metabisulfite &ndash; INS 223) tùy chọn.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng:</strong>{' '}
                        18 tháng khi bảo quản ở 16–25 &deg;C; 12 tháng khi bảo quản ở 25–30 &deg;C.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Điều kiện bảo quản:</strong>{' '}
                        Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isSoftDriedWhiteDragon ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        NO ADDED SUGAR SOFT DRIED WHITE DRAGON FRUIT
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        White dragon fruit flesh (100%) &mdash; no added sugar, zero artificial additives.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Concentration Yield:</strong>{' '}
                        Less than 10% fresh-to-dried yield, locking in natural fruit essence.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life &amp; Storage:</strong>{' '}
                        18 months at 16–25 &deg;C; 12 months at 25–30 &deg;C. Store in a cool, dry place and avoid direct sunlight.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        THANH LONG RUỘT TRẮNG SẤY DẺO KHÔNG ĐƯỜNG
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        100% thịt quả thanh long ruột trắng tươi &mdash; không thêm đường, không phụ gia nhân tạo.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Tỷ lệ cô đặc:</strong>{' '}
                        Tỷ lệ thu hồi dưới 10%, khóa trọn tinh túy dinh dưỡng tự nhiên của trái cây.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng &amp; Bảo quản:</strong>{' '}
                        18 tháng ở 16–25 &deg;C; 12 tháng ở 25–30 &deg;C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : isCrispyCoconutChips ? (
              <div className="border-y border-[#EAEDE4] py-5 space-y-3">
                <h2 className="font-display text-xl font-bold text-[#1A261B]">
                  {lang === 'en' ? '1. Product Information' : '1. Thông tin sản phẩm'}
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5B4D] leading-relaxed list-disc pl-5">
                  {lang === 'en' ? (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Product name:</strong>{' '}
                        CRISPY COCONUT CHIPS (100% OIL-FREE BAKED)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Ingredients:</strong>{' '}
                        Coconut flesh (92.2%), sugar (including white sugar and dextrose monohydrate), salt, antioxidant (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Processing:</strong>{' '}
                        100% oil-free special drying procedure (not deep-fried or vacuum-fried).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Shelf Life &amp; Storage:</strong>{' '}
                        12 months from manufacturing date. Store in a cool, dry place away from direct sunlight; seal tightly after opening.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Origin:</strong> Vietnam
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong className="text-[#1A261B]">Tên sản phẩm:</strong>{' '}
                        DỪA SẤY GIÒN (100% KHÔNG CHIÊN DẦU)
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Thành phần:</strong>{' '}
                        Thịt quả dừa (92,2%), đường (bao gồm đường trắng và dextrose monohydrate), muối, chất chống oxy hóa (sodium metabisulfite &ndash; INS 223).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Quy trình chế biến:</strong>{' '}
                        Sấy theo quy trình đặc biệt 100% không chiên dầu (không chiên ngập dầu hay chiên chân không).
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Hạn sử dụng &amp; Bảo quản:</strong>{' '}
                        12 tháng kể từ ngày sản xuất. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp; đóng kín túi sau khi mở.
                      </li>
                      <li>
                        <strong className="text-[#1A261B]">Xuất xứ:</strong> Việt Nam
                      </li>
                    </>
                  )}
                </ul>
              </div>
            ) : (
              /* Structured Product Specifications for other SKUs */
              <div className="divide-y divide-[#EAEDE4] border-y border-[#EAEDE4]">
                {displayProduct.ingredients.trim() && (
                  <div className="py-4">
                    <h2 className="text-sm font-semibold text-[#1A261B] mb-1.5">
                      {lang === 'en' ? 'Ingredients' : 'Thành phần nguyên liệu'}
                    </h2>
                    <p className="text-sm text-[#4B5B4D] leading-relaxed">
                      {displayProduct.ingredients}
                    </p>
                  </div>
                )}

                {displayProduct.highlights.length > 0 && (
                  <div className="py-4">
                    <h2 className="text-sm font-semibold text-[#1A261B] mb-2">
                      {lang === 'en' ? 'Key Highlights' : 'Đặc điểm nổi bật'}
                    </h2>
                    <ul className="space-y-2">
                      {displayProduct.highlights.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-[#4B5B4D]"
                        >
                          <Check
                            className="w-4 h-4 text-[#8DBF45] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {displayProduct.packagingSpecs.trim() && (
                  <div className="py-4">
                    <h2 className="text-sm font-semibold text-[#1A261B] mb-1.5 flex items-center gap-2">
                      <Package className="w-4 h-4 text-[#315C32]" aria-hidden="true" />
                      <span>
                        {lang === 'en'
                          ? 'Packaging Specifications'
                          : 'Quy cách đóng gói'}
                      </span>
                    </h2>
                    <p className="text-sm text-[#4B5B4D] leading-relaxed">
                      {displayProduct.packagingSpecs}
                    </p>
                  </div>
                )}

                {displayProduct.storageInfo.trim() && (
                  <div className="py-4">
                    <h2 className="text-sm font-semibold text-[#1A261B] mb-1.5">
                      {lang === 'en'
                        ? 'Storage Instructions'
                        : 'Thông tin bảo quản'}
                    </h2>
                    <p className="text-sm text-[#4B5B4D] leading-relaxed">
                      {displayProduct.storageInfo}
                    </p>
                  </div>
                )}

                {((lang === 'en'
                  ? displayProduct.instructionsEn || displayProduct.instructions
                  : displayProduct.instructions) || ''
                ).trim() && (
                  <div className="py-4">
                    <h2 className="text-sm font-semibold text-[#1A261B] mb-1.5">
                      {lang === 'en' ? 'Usage & Guidelines' : 'Hướng dẫn'}
                    </h2>
                    <div className="space-y-1.5 text-sm text-[#4B5B4D] leading-relaxed">
                      {(
                        (lang === 'en'
                          ? displayProduct.instructionsEn ||
                            displayProduct.instructions
                          : displayProduct.instructions) || ''
                      )
                        .split(/\n+/)
                        .filter((line) => line.trim())
                        .map((line, idx) => (
                          <p key={idx}>{line}</p>
                        ))}
                    </div>
                  </div>
                )}

                {displayProduct.origin.trim() && (
                  <div className="py-4">
                    <h2 className="text-sm font-semibold text-[#1A261B] mb-1.5">
                      {lang === 'en' ? 'Origin' : 'Xuất xứ'}
                    </h2>
                    <p className="text-sm text-[#4B5B4D] leading-relaxed">
                      {displayProduct.origin}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Full Reference Content for Soft Dried Mango, Pineapple, Passion Fruit, Pomelo Peel, Soursop, Red & White Dragon Fruit, Mix, Pink Guava, Orange, Papaya, and Jackfruit */}
        {isSoftDriedMango && <SoftDriedMangoFullContent lang={lang} />}
        {isSoftDriedUnsweetenedMango && (
          <SoftDriedUnsweetenedMangoFullContent lang={lang} />
        )}
        {isSoftDriedUnsweetenedBanana && (
          <SoftDriedUnsweetenedBananaFullContent lang={lang} />
        )}
        {isMangoBar && <MangoBarFullContent lang={lang} />}
        {isPassionFruitBar && <PassionFruitBarFullContent lang={lang} />}
        {isGuavaBar && <GuavaBarFullContent lang={lang} />}
        {isRedDragonBar && <RedDragonFruitBarFullContent lang={lang} />}
        {isPapayaBar && <PapayaBarFullContent lang={lang} />}
        {isJackfruitBar && <JackfruitBarFullContent lang={lang} />}
        {isPineappleBar && <PineappleBarFullContent lang={lang} />}
        {isSoftDriedPineapple && <SoftDriedPineappleFullContent lang={lang} />}
        {isSoftDriedPassion && <SoftDriedPassionFruitFullContent lang={lang} />}
        {isSoftDriedPomeloPassion && (
          <SoftDriedPomeloPassionFullContent lang={lang} />
        )}
        {isSoftDriedPomelo && <SoftDriedPomeloPeelFullContent lang={lang} />}
        {isSoftDriedSoursop && <SoftDriedSoursopFullContent lang={lang} />}
        {isSoftDriedRedDragon && <SoftDriedRedDragonFullContent lang={lang} />}
        {isSoftDriedWhiteDragon && <SoftDriedWhiteDragonFullContent lang={lang} />}
        {isCrispyCoconutChips && <CrispyCoconutChipsFullContent lang={lang} />}
        {isChocoBanana && <ChocolateDippedBananaFullContent lang={lang} />}
        {isChocoMango && <ChocolateDippedMangoFullContent lang={lang} />}
        {isChocoCutMango && (
          <ChocolateDippedMangoFullContent lang={lang} variant="cut" />
        )}
        {isChocoOrange && <ChocolateDippedOrangeFullContent lang={lang} />}
        {isChocoCutOrange && (
          <ChocolateDippedOrangeFullContent lang={lang} variant="cut" />
        )}
        {isChocoPineapple && (
          <ChocolateDippedPineappleFullContent lang={lang} />
        )}
        {isChocoCutPineapple && (
          <ChocolateDippedPineappleFullContent lang={lang} variant="cut" />
        )}
        {isSoftDriedMix && <SoftDriedMixFruitsFullContent lang={lang} />}
        {isSoftDriedPinkGuava && <SoftDriedPinkGuavaFullContent lang={lang} />}
        {isSoftDriedWhiteGuava && <SoftDriedWhiteGuavaFullContent lang={lang} />}
        {isSoftDriedOrange && <SoftDriedOrangeFullContent lang={lang} />}
        {isSoftDriedPapaya && <SoftDriedPapayaFullContent lang={lang} />}
        {isSoftDriedJackfruit && <SoftDriedJackfruitFullContent lang={lang} />}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#EAEDE4]">
            <h2 className="font-display text-2xl font-bold text-[#1A261B] mb-6">
              {lang === 'en'
                ? 'Other Soft-Dried Fruit Products'
                : 'Các sản phẩm trái cây sấy dẻo khác'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProducts.map((item) => {
                const displayItem = getLocalizedProduct(item, lang);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="text-left bg-white border border-[#E5E8E0] rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="aspect-[4/3] bg-[#F7F8F4]">
                      <ProductVisual
                        imageUrl={displayItem.imageUrl}
                        alt={displayItem.name}
                      />
                    </div>
                    <div className="p-4">
                      <div className="text-xs text-[#5E6E60] mb-1">
                        {translateCategory(displayItem.fruitCategory, lang)} ·{' '}
                        {translateFlavor(displayItem.flavor, lang)}
                      </div>
                      <div className="font-semibold text-[#1A261B]">
                        {displayItem.name}
                      </div>
                      <div className="mt-2 text-xs font-semibold text-[#315C32]">
                        {lang === 'en' ? 'View details →' : 'Xem chi tiết →'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
