import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  CompanyInfo,
  FlavorProfile,
  FruitCategory,
  InquiryType,
  Product,
} from './types';

export type Language = 'vi' | 'en';

const STORAGE_KEY = 'ltt_lang_v2';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({children}: {children: ReactNode}) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'vi') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'en';
  });

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  };

  const toggleLang = () => {
    setLang(lang === 'vi' ? 'en' : 'vi');
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'en'
        ? 'Le Trung Thien – Natural Soft-Dried Fruits of Vietnam'
        : 'Lê Trung Thiên – Trái Cây Sấy Dẻo Tự Nhiên Việt Nam';
  }, [lang]);

  const value = useMemo(
    () => ({lang, setLang, toggleLang}),
    [lang],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'en',
      setLang: () => {},
      toggleLang: () => {},
    };
  }
  return ctx;
}

const CATEGORY_EN: Record<'Tất cả' | FruitCategory, string> = {
  'Tất cả': 'All',
  'Xoài': 'Mango',
  'Thanh long': 'Dragon Fruit',
  'Mít': 'Jackfruit',
  'Chanh dây': 'Passion Fruit',
  'Vỏ bưởi': 'Pomelo Peel',
  'Mãng cầu': 'Soursop',
  'Thơm (Dứa)': 'Pineapple',
  'Ổi': 'Guava',
  'Cam': 'Orange',
  'Đu đủ': 'Papaya',
  'Khác': 'Other',
};

const FLAVOR_EN: Record<'Tất cả vị' | FlavorProfile, string> = {
  'Tất cả vị': 'All Flavors',
  'Nguyên bản': 'Original',
  'Ít đường': 'Low Sugar',
  'Muối ớt': 'Chili Salt',
  'Mật ong & Thảo mộc': 'Honey & Herbs',
};

const INQUIRY_TYPE_EN: Record<InquiryType, string> = {
  'Báo giá sỉ / Đại lý': 'Wholesale / Distributor Quote',
  'Tư vấn sản phẩm': 'Product Consultation',
  'Hợp tác nguồn cung': 'Raw Fruit Sourcing Partnership',
  'Gia công OEM / Xuất khẩu': 'OEM Manufacturing / Export',
};

export function translateCategory(
  category: 'Tất cả' | FruitCategory,
  lang: Language,
): string {
  return lang === 'en' ? CATEGORY_EN[category] || category : category;
}

export function translateFlavor(
  flavor: 'Tất cả vị' | FlavorProfile,
  lang: Language,
): string {
  return lang === 'en' ? FLAVOR_EN[flavor] || flavor : flavor;
}

export function translateInquiryType(type: InquiryType, lang: Language): string {
  return lang === 'en' ? INQUIRY_TYPE_EN[type] || type : type;
}

export function translatePriceUnit(unit: string, lang: Language): string {
  if (lang === 'vi') return unit;
  const trimmed = unit.trim();
  if (/^Túi\s+/i.test(trimmed)) {
    return trimmed.replace(/^Túi\s+/i, 'Pouch ');
  }
  if (/^Hộp\s+/i.test(trimmed)) {
    return trimmed.replace(/^Hộp\s+/i, 'Box ');
  }
  if (/^Thùng\s+/i.test(trimmed)) {
    return trimmed.replace(/^Thùng\s+/i, 'Carton ');
  }
  return trimmed;
}

interface ProductEnglishOverride {
  name: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  packagingSpecs: string;
  storageInfo: string;
}

const SOFT_DRIED_MANGO_GALLERY = [
  '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
  '/src/assets/images/mango_slices_clean_1797300633774.jpg',
  '/src/assets/images/mango_factory_clean_1797300634399.jpg',
  '/src/assets/images/mango_orchard_clean_1797300633638.jpg',
  '/src/assets/images/mango_bulk_pack_clean_1797300636887.jpg',
];

const SOFT_DRIED_PINEAPPLE_GALLERY = [
  '/src/assets/images/pineapple_bowl_clean_1797301186691.jpg',
  '/src/assets/images/pineapple_rings_clean_1797301185204.jpg',
  '/src/assets/images/pineapple_bulk_clean_1797301186863.jpg',
  '/assets/aistudio/image_820519a1.png',
];

const SOFT_DRIED_PASSION_GALLERY = [
  '/src/assets/images/passion_fruit_bowl_clean_1797301847274.jpg',
  '/src/assets/images/passion_fruit_red_clean_1797301848368.jpg',
  '/src/assets/images/passion_fruit_yellow_clean_1797301854620.jpg',
];

const SOFT_DRIED_PINK_GUAVA_IMAGE = '/assets/aistudio/image_78bbfaaf.png';
const SOFT_DRIED_ORANGE_IMAGE =
  '/src/assets/images/orange_bowl_clean_1797303604660.jpg';
const SOFT_DRIED_PAPAYA_GALLERY = [
  '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
  '/src/assets/images/papaya_pile_clean_1797312265901.jpg',
  '/src/assets/images/papaya_tray_clean_1797312263882.jpg',
];
const SOFT_DRIED_JACKFRUIT_GALLERY = [
  '/src/assets/images/jackfruit_bowl_clean_1797312731063.jpg',
  '/src/assets/images/jackfruit_racks_yellow_clean_1797312729152.jpg',
  '/src/assets/images/jackfruit_racks_amber_clean_1797312729467.jpg',
];

const PRODUCT_EN_OVERRIDES: Record<string, ProductEnglishOverride> = {
  'prod-xoai-nguyen-ban': {
    name: 'SOFT DRIED MANGO',
    shortDescription:
      'NATURED BY THE RICH SILT OF THE MEKONG DELTA — High international recognition with low added sugar, rich tropical aroma and natural chewiness.',
    fullDescription:
      'Our All-Time Best Seller: Globally loved snack appealing across all generations. High international recognition with low added sugar, rich tropical aroma and natural chewiness.',
    highlights: [
      'Top 3 global best-seller leading export volume out of Vietnam',
      'Low-sugar recipe crafted for chewy texture and optimal shelf stability',
      'Trusted across EU, USA, Israel, South Korea, Thailand, and the Philippines',
      'Retail OEM/ODM bags and 20 kg bulk wholesale cartons available',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
  },
  'prod-xoai-muoi-ot': {
    name: 'Chili Salt Soft-Dried Mango',
    shortDescription:
      'Sweet ripe mango slices coated in aromatic Tay Ninh chili salt for a vibrant sweet-spicy kick.',
    fullDescription:
      'Combining thick-cut ripe mangoes with fragrant roasted chili salt, our Chili Salt Soft-Dried Mango delivers a bold tropical taste: lingering natural mango sweetness balanced with lively savory heat.',
    highlights: [
      'Evenly seasoned slices with balanced savory heat',
      'Consistent slice thickness with 14–16% soft-chewy moisture',
      'Top-selling SKU for modern retail and convenience stores',
    ],
    packagingSpecs: 'Zip pouch 100g, 250g, 500g · Master carton 20 pouches or 5kg bulk',
    storageInfo:
      'Reseal zip pouch tightly after opening; keep cool below 25°C. Shelf life: 9 months.',
  },
  'prod-thanh-long': {
    name: 'Low-Sugar Soft-Dried Red Dragon Fruit',
    shortDescription:
      'Vibrant natural ruby hue rich in dietary fiber and antioxidants with light, refreshing sweetness.',
    fullDescription:
      'Made from peak-harvest red dragon fruit from Binh Thuan and Long An, Le Trung Thien Soft-Dried Dragon Fruit retains its vivid natural magenta pigment and crisp tiny seeds. Low-sugar processing makes it an ideal choice for health-conscious consumers.',
    highlights: [
      '100% natural color from red dragon fruit betacyanin pigments',
      'Low sugar, clean refreshing taste without cloying sweetness',
      'Delicate crunchy seeds create a signature texture',
    ],
    packagingSpecs: 'Zip pouch 150g, 250g, 500g · B2B wholesale carton 5kg',
    storageInfo:
      'Keep away from humidity and direct sunlight. Shelf life: 8 months.',
  },
  'prod-mit-say-deo': {
    name: 'SOFT DRIED JACKFRUIT',
    shortDescription:
      'A Fragrant Gift from Heritage Gardens — unmistakable rich aroma, trending plant-based meat alternative, and golden chewy slices.',
    fullDescription:
      'A Fragrant Gift from Heritage Gardens. Featuring an unmistakable, rich fragrance and distinct flavor that drives high consumer approval worldwide, plus a golden, perfectly chewy texture.',
    highlights: [
      'Unique Aroma & High Appeal: Rich fragrance and distinct flavor loved worldwide',
      'Trending Plant-Based Meat Alternative searched by buyers in Western markets',
      'Premium Chewy Texture: Golden slices delivering authentic tropical taste',
      'Certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
  },
  'prod-thom-say-deo': {
    name: 'SOFT DRIED PINEAPPLE LESS SUGAR',
    shortDescription:
      'The intense soul of the pineapple — processed using advanced low-temperature heat pump drying technology to retain natural aroma and vibrant flavor.',
    fullDescription:
      'Soft Dried Pineapple Less Sugar offers a delicately lighter sweetness that preserves the fruit’s natural flavor. This best-selling dried tropical pineapple maintains its vibrant color, tender texture, and balanced taste - capturing the pure essence of premium soft dried honey pineapple.',
    highlights: [
      'Delicately lighter sweetness preserving natural honey pineapple flavor',
      'Advanced low-temperature heat pump drying technology',
      'Retail OEM/ODM bags and 20 kg bulk wholesale cartons available',
      'Certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
  },
  'prod-chanh-day': {
    name: 'SOFT DRIED PASSION FRUIT (SLICES)',
    shortDescription:
      'The timeless signature that started our tropical journey — Central Highlands passion fruit crafted with low-temperature drying technology.',
    fullDescription:
      'Soft Dried Passion Fruit is one of our very first products and remains our ultimate signature product, deeply loved by both domestic and international markets. Featuring an optimal tender, chewy texture and a naturally gentle flavor, this innovative snack is highly favored by those seeking a unique, premium tropical dried fruit experience.',
    highlights: [
      'Sourced directly from the Central Highlands of Vietnam',
      'Tender, chewy texture via advanced low-temperature drying technology',
      'Retail OEM/ODM bags and 20 kg bulk wholesale cartons available',
      'Certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA 4 pillars',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
  },
  'prod-vo-buoi': {
    name: 'Essential-Oil Soft-Dried Pomelo Peel',
    shortDescription:
      'Green-skin pomelo peel debittered carefully to keep natural citrus oils and soothing chewiness.',
    fullDescription:
      'Using aromatic Ben Tre green-skin pomelo peel, our gentle debittering and low-heat drying process preserves natural citrus essential oils, delivering a mildly sweet, cooling finish rich in natural fiber.',
    highlights: [
      'Retains soothing natural pomelo essential oil aroma',
      'Tender, chewy strips with zero harsh bitterness',
      'Low-calorie snack ideal alongside hot tea',
    ],
    packagingSpecs: 'PET jar 200g, Zip pouch 250g, 500g · 5kg wholesale carton',
    storageInfo: 'Keep tightly sealed in a cool place. Shelf life: 9 months.',
  },
  'prod-mang-cau': {
    name: 'Soft-Dried Soursop',
    shortDescription:
      'Creamy white soursop segments, silky-chewy with signature gentle tartness and sweet finish.',
    fullDescription:
      'Made from fresh Mekong Delta soursop carefully deseeded by hand and slow-dried at low temperatures to preserve vitamin C, fiber, and its beloved delicate sweet-tart profile.',
    highlights: [
      'Silky chewy flesh with most seeds removed for convenience',
      'Balanced natural sweet-tart taste rich in vitamin C',
      'High-demand specialty product for export markets',
    ],
    packagingSpecs: 'Zip pouch 200g, 500g · Custom export packaging available',
    storageInfo:
      'Store in a cool dry place or refrigerate. Shelf life: 8 months.',
  },
  'prod-oi-say-deo': {
    name: 'SOFT DRIED PINK GUAVA',
    shortDescription:
      'Vibrant Pink Guava: The Ultimate Vitamin C Superfruit — subtle tartness with a signature sweet aftertaste and natural pink flesh.',
    fullDescription:
      'Boasts a Vitamin C content that tops the charts (far exceeding oranges and lemons), featuring a subtle tartness followed by a characteristic sweet aftertaste once concentrated through drying.',
    highlights: [
      'Top-tier Vitamin C content: Far surpassing oranges and lemons',
      'Distinctive flavor profile: Subtle tartness with signature sweet aftertaste',
      'Natural appealing pink flesh that stimulates the appetite',
      'Exciting market novelty in EU and US markets with OEM/bulk packaging',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
  },
  'prod-cam-say-deo': {
    name: 'SOFT DRIED ORANGE SLICES',
    shortDescription:
      'More than Fruit — An Intensified Orange Experience crafted from imported fresh Navel oranges with 100% edible peel and vibrant natural color.',
    fullDescription:
      'Manufactured from imported fresh Navel oranges in Vietnam, gently dehydrated to lock in intense citrus flavors, essential nutrients, and a tender peel completely free of bitterness—ideal for snacking, chocolate dipping, gourmet pastry decoration, or mixology.',
    highlights: [
      'Premium Navel Source: Manufactured from imported fresh Navel oranges',
      'Subconscious Visual Appeal: Naturally vibrant color that instantly attracts buyers',
      '100% Edible with Peel: Optimally cured to eliminate bitterness across pulp and peel',
      'Ideal for chocolate dipping, gourmet pastry decoration, or artisanal mixology',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
  },
  'prod-du-du-say-deo': {
    name: 'SOFT DRIED PAPAYA',
    shortDescription:
      'Tree-ripened, juicy, and naturally sweet — tender, melt-in-your-mouth texture with zero fibrous feel and balanced tropical flavor.',
    fullDescription:
      'Tree-ripened, juicy, and naturally sweet. Soft Dried Papaya is one of our best-selling products. This premium snack features a tender, melt-in-your-mouth texture with zero fibrous feel. Harvested at peak ripeness in rich tropical regions, it offers a beautifully balanced flavor across global markets.',
    highlights: [
      'Tree-ripened, juicy, and naturally sweet with zero fibrous feel',
      'Ideal for ice cream/pastry toppings, cereals, yogurt, tea infusions, or chocolate dipping',
      'Retail OEM/ODM bags and 20 kg bulk wholesale cartons available',
      'Certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
  },
  'prod-mix-nhiet-doi': {
    name: 'Tropical Soft-Dried Fruit Medley',
    shortDescription:
      'Curated assortment of 5 Vietnamese specialty dried fruits (mango, pineapple, dragon fruit, jackfruit, pomelo peel).',
    fullDescription:
      'Designed for customers wishing to sample diverse Vietnamese tropical flavors or present refined corporate gifts. Each fruit variety is balanced for color, aroma, and natural taste.',
    highlights: [
      'Vibrant colors and distinct flavors from 5 signature fruits',
      'Elegant packaging ready for festive and corporate gifting',
      'Private-label OEM/ODM customization supported',
    ],
    packagingSpecs: 'Gift box 500g (5 x 100g packs) · Assorted 300g pouch',
    storageInfo: 'Store in a cool, dry place. Shelf life: 8 months.',
  },
};

export function getLocalizedProduct(product: Product, lang: Language): Product {
  const customAssets =
    product.id === 'prod-xoai-nguyen-ban'
      ? {
          imageUrl: SOFT_DRIED_MANGO_GALLERY[0],
          galleryImages: SOFT_DRIED_MANGO_GALLERY,
          origin: lang === 'en' ? 'Vietnam' : 'Việt Nam',
        }
      : product.id === 'prod-thom-say-deo'
        ? {
            imageUrl: SOFT_DRIED_PINEAPPLE_GALLERY[0],
            galleryImages: SOFT_DRIED_PINEAPPLE_GALLERY,
            origin: lang === 'en' ? 'Vietnam' : 'Việt Nam',
          }
        : product.id === 'prod-chanh-day'
          ? {
              imageUrl: SOFT_DRIED_PASSION_GALLERY[0],
              galleryImages: SOFT_DRIED_PASSION_GALLERY,
              origin: lang === 'en' ? 'Vietnam' : 'Việt Nam',
            }
          : product.id === 'prod-oi-say-deo'
            ? {
                imageUrl: SOFT_DRIED_PINK_GUAVA_IMAGE,
                galleryImages: [SOFT_DRIED_PINK_GUAVA_IMAGE],
                origin: lang === 'en' ? 'Vietnam' : 'Việt Nam',
              }
            : product.id === 'prod-cam-say-deo'
              ? {
                  imageUrl: SOFT_DRIED_ORANGE_IMAGE,
                  galleryImages: [SOFT_DRIED_ORANGE_IMAGE],
                  origin:
                    lang === 'en'
                      ? 'Fresh oranges imported from Australia, made in Vietnam'
                      : 'Cam tươi nhập khẩu từ Úc, sản xuất tại Việt Nam',
                }
              : product.id === 'prod-du-du-say-deo'
                ? {
                    imageUrl: SOFT_DRIED_PAPAYA_GALLERY[0],
                    galleryImages: SOFT_DRIED_PAPAYA_GALLERY,
                    origin: lang === 'en' ? 'Vietnam' : 'Việt Nam',
                  }
                : product.id === 'prod-mit-say-deo'
                  ? {
                      imageUrl: SOFT_DRIED_JACKFRUIT_GALLERY[0],
                      galleryImages: SOFT_DRIED_JACKFRUIT_GALLERY,
                      origin: lang === 'en' ? 'Vietnam' : 'Việt Nam',
                    }
                  : {};

  if (lang === 'vi') {
    if (product.id === 'prod-xoai-nguyen-ban') {
      return {
        ...product,
        name: 'Xoài sấy dẻo',
        shortDescription:
          'Bồi đắp bởi phù sa trù phú Đồng bằng Sông Cửu Long — ít đường, hương thơm nhiệt đới đậm đà và độ dẻo mềm tự nhiên.',
        packagingSpecs:
          'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
        storageInfo:
          '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
        ...customAssets,
      };
    }
    if (product.id === 'prod-thom-say-deo') {
      return {
        ...product,
        name: 'Thơm sấy dẻo ít đường',
        shortDescription:
          'Linh hồn đậm đà của trái thơm — sấy bơm nhiệt nhiệt độ thấp giữ trọn hương thơm nồng nàn, màu sắc rực rỡ và độ ngọt thanh ít đường.',
        packagingSpecs:
          'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
        storageInfo:
          '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
        ...customAssets,
      };
    }
    if (product.id === 'prod-chanh-day') {
      return {
        ...product,
        name: 'Chanh dây sấy dẻo (dạng lát)',
        shortDescription:
          'Dấu ấn vượt thời gian khởi đầu hành trình trái cây nhiệt đới — chanh dây Tây Nguyên sấy nhiệt độ thấp giữ trọn vị tự nhiên và độ dẻo mềm.',
        packagingSpecs:
          'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
        storageInfo:
          '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
        ...customAssets,
      };
    }
    if (product.id === 'prod-oi-say-deo') {
      return {
        ...product,
        name: 'Ổi hồng sấy dẻo',
        shortDescription:
          'Siêu trái cây giàu Vitamin C vượt trội, vị chua thanh dịu nhẹ quyện hậu ngọt đặc trưng cùng sắc hồng tự nhiên bắt mắt.',
        packagingSpecs:
          'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
        storageInfo:
          '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
        ...customAssets,
      };
    }
    if (product.id === 'prod-cam-say-deo') {
      return {
        ...product,
        name: 'Cam sấy dẻo (dạng lát)',
        shortDescription:
          'Hơn cả trái cây — trải nghiệm cam Navel nhập khẩu cô đặc dưỡng chất, ăn trọn cả vỏ không đắng cùng sắc cam rực rỡ tự nhiên.',
        packagingSpecs:
          'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
        storageInfo:
          '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
        ...customAssets,
      };
    }
    if (product.id === 'prod-du-du-say-deo') {
      return {
        ...product,
        name: 'Đu đủ sấy dẻo',
        shortDescription:
          'Chín cây, mọng nước và ngọt dịu tự nhiên — từng lát đu đủ mềm dẻo tan nhẹ trong miệng, không xơ cứng, giữ trọn hương vị nhiệt đới hài hòa.',
        packagingSpecs:
          'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
        storageInfo:
          '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
        ...customAssets,
      };
    }
    if (product.id === 'prod-mit-say-deo') {
      return {
        ...product,
        name: 'Mít sấy dẻo',
        shortDescription:
          'Món quà thơm lừng từ những khu vườn di sản — hương thơm đặc trưng quyến rũ, độ dẻo mềm vàng ươm cùng nguồn chất xơ thực vật tự nhiên.',
        packagingSpecs:
          'Túi zip, túi giấy kraft OEM/ODM · Thùng sỉ 20 kg (8 túi PE × 2,5 kg; 4 túi PE × 5 kg)',
        storageInfo:
          '18 tháng khi bảo quản ở 16–25 °C; 12 tháng khi bảo quản ở 25–30 °C. Bảo quản nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp.',
        ...customAssets,
      };
    }
    return product;
  }

  const override = PRODUCT_EN_OVERRIDES[product.id];
  if (!override) {
    return {
      ...product,
      ...customAssets,
      priceUnit: translatePriceUnit(product.priceUnit, 'en'),
    };
  }
  return {
    ...product,
    ...override,
    ...customAssets,
    priceUnit: translatePriceUnit(product.priceUnit, 'en'),
  };
}

export function getLocalizedCompany(
  company: CompanyInfo,
  lang: Language,
): CompanyInfo {
  if (lang === 'vi') return company;

  const isDefaultName =
    company.companyName.trim().toUpperCase() === 'CÔNG TY TNHH LÊ TRUNG THIÊN';
  const isDefaultSlogan =
    company.slogan.trim() === 'Lưu Giữ Giá Trị Thiên Nhiên';
  const isDefaultAddress =
    company.address.trim() === '450 Nguyễn Xiển, Phường Long Bình, TPHCM';
  const isDefaultHours =
    company.businessHours.trim() === 'Thứ 2 – Thứ 7: 08:00 – 17:30';
  const isDefaultFb = company.facebook.trim() === 'Đang cập nhật';

  return {
    ...company,
    companyName: isDefaultName ? 'LE TRUNG THIEN CO., LTD' : company.companyName,
    slogan: isDefaultSlogan ? "Preserving Nature's Value" : company.slogan,
    address: isDefaultAddress
      ? '450 Nguyen Xien St., Long Binh Ward, Ho Chi Minh City, Vietnam'
      : company.address,
    businessHours: isDefaultHours
      ? 'Mon – Sat: 08:00 – 17:30'
      : company.businessHours,
    facebook: isDefaultFb ? 'Updating soon' : company.facebook,
  };
}
