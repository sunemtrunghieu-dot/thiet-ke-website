import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {SEED_PRODUCTS_BY_ID} from './data/seedData';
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

const VIETNAMESE_CHAR_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

export function hasVietnameseText(text: string): boolean {
  return VIETNAMESE_CHAR_RE.test(text);
}

export function translatePriceUnit(unit: string, lang: Language): string {
  if (lang === 'vi') return unit;
  let translated = unit.trim();
  translated = translated
    .replace(/^Hộp quà\s+/i, 'Gift box ')
    .replace(/^Túi\s+/i, 'Pouch ')
    .replace(/^Hộp\s+/i, 'Box ')
    .replace(/^Thùng\s+/i, 'Carton ')
    .replace(/\(Báo giá theo số lượng\)/gi, '(Quote by quantity)');
  return translated;
}

interface ProductEnglishOverride {
  name: string;
  shortDescription: string;
  fullDescription: string;
  ingredients?: string;
  highlights: string[];
  packagingSpecs: string;
  storageInfo: string;
  origin?: string;
}

const SOFT_DRIED_MANGO_GALLERY = [
  '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
  '/src/assets/images/mango_slices_clean_1797300633774.jpg',
  '/src/assets/images/mango_factory_clean_1797300634399.jpg',
  '/src/assets/images/mango_orchard_clean_1797300633638.jpg',
  '/assets/aistudio/image_75c772dd.png',
  '/src/assets/images/mango_bulk_pack_clean_1797300636887.jpg',
];

const LEGACY_MANGO_IMAGES = new Set([
  '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
  '/assets/aistudio/image_b9306f1c.png',
  '/assets/aistudio/image_f963ae3f.png',
]);

const SOFT_DRIED_PINEAPPLE_GALLERY = [
  '/src/assets/images/pineapple_bowl_clean_1797320779513.jpg',
  '/src/assets/images/pineapple_rings_clean_1797320779028.jpg',
  '/src/assets/images/pineapple_bulk_clean_1797320779565.jpg',
  '/src/assets/images/pineapple_carton_clean_1797320783306.jpg',
  '/src/assets/images/pineapple_racks_clean_1797320781759.jpg',
];

const LEGACY_PINEAPPLE_IMAGES = new Set([
  '/src/assets/images/pineapple_bowl_clean_1797301186691.jpg',
  '/src/assets/images/pineapple_rings_clean_1797301185204.jpg',
  '/src/assets/images/pineapple_bulk_clean_1797301186863.jpg',
  '/src/assets/images/product_thom_say_deo_1796193457481.jpg',
  '/assets/aistudio/image_820519a1.png',
]);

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

const LEGACY_JACKFRUIT_IMAGES = new Set([
  '/src/assets/images/product_mit_say_deo_1796193457306.jpg',
]);

const PRODUCT_EN_OVERRIDES: Record<string, ProductEnglishOverride> = {
  'prod-xoai-nguyen-ban': {
    name: 'SOFT DRIED MANGO',
    shortDescription:
      'NATURED BY THE RICH SILT OF THE MEKONG DELTA — High international recognition with low added sugar, rich tropical aroma and natural chewiness.',
    fullDescription:
      'Our All-Time Best Seller: Globally loved snack appealing across all generations. High international recognition with low added sugar, rich tropical aroma and natural chewiness.',
    ingredients: '',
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
    origin: 'Vietnam',
  },
  'prod-xoai-muoi-ot': {
    name: 'Chili Salt Soft-Dried Mango',
    shortDescription:
      'Sweet ripe mango slices coated in aromatic Tay Ninh chili salt for a vibrant sweet-spicy kick.',
    fullDescription:
      'Combining thick-cut ripe mangoes with fragrant roasted chili salt, our Chili Salt Soft-Dried Mango delivers a bold tropical taste: lingering natural mango sweetness balanced with lively savory heat.',
    ingredients:
      'Fresh selected mangoes (94%), cane sugar, natural roasted chili salt.',
    highlights: [
      'Evenly seasoned slices with balanced savory heat',
      'Consistent slice thickness with 14–16% soft-chewy moisture',
      'Top-selling SKU for modern retail and convenience stores',
    ],
    packagingSpecs: 'Zip pouch 100g, 250g, 500g · Master carton 20 pouches or 5kg bulk',
    storageInfo:
      'Reseal zip pouch tightly after opening; keep cool below 25°C. Shelf life: 9 months.',
    origin: 'Vietnam',
  },
  'prod-thanh-long': {
    name: 'Low-Sugar Soft-Dried Red Dragon Fruit',
    shortDescription:
      'Vibrant natural ruby hue rich in dietary fiber and antioxidants with light, refreshing sweetness.',
    fullDescription:
      'Made from peak-harvest red dragon fruit from Binh Thuan and Long An, Le Trung Thien Soft-Dried Dragon Fruit retains its vivid natural magenta pigment and crisp tiny seeds. Low-sugar processing makes it an ideal choice for health-conscious consumers.',
    ingredients: 'Fresh red dragon fruit (98%), pure cane sugar (2%).',
    highlights: [
      '100% natural color from red dragon fruit betacyanin pigments',
      'Low sugar, clean refreshing taste without cloying sweetness',
      'Delicate crunchy seeds create a signature texture',
    ],
    packagingSpecs: 'Zip pouch 150g, 250g, 500g · B2B wholesale carton 5kg',
    storageInfo:
      'Keep away from humidity and direct sunlight. Shelf life: 8 months.',
    origin: 'Binh Thuan & Long An, Vietnam',
  },
  'prod-mit-say-deo': {
    name: 'SOFT DRIED JACKFRUIT',
    shortDescription:
      'A Fragrant Gift from Heritage Gardens — unmistakable rich aroma, trending plant-based meat alternative, and golden chewy slices.',
    fullDescription:
      'A Fragrant Gift from Heritage Gardens. Featuring an unmistakable, rich fragrance and distinct flavor that drives high consumer approval worldwide, plus a golden, perfectly chewy texture.',
    ingredients:
      'Jackfruit (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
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
    origin: 'Vietnam',
  },
  'prod-thom-say-deo': {
    name: 'SOFT DRIED PINEAPPLE LESS SUGAR',
    shortDescription:
      'The intense soul of the pineapple — processed using advanced low-temperature heat pump drying technology to retain natural aroma and vibrant flavor.',
    fullDescription:
      'Soft Dried Pineapple Less Sugar offers a delicately lighter sweetness that preserves the fruit’s natural flavor. This best-selling dried tropical pineapple maintains its vibrant color, tender texture, and balanced taste - capturing the pure essence of premium soft dried honey pineapple.',
    ingredients:
      'Pineapple (97%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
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
    origin: 'Vietnam',
  },
  'prod-chanh-day': {
    name: 'SOFT DRIED PASSION FRUIT (SLICES)',
    shortDescription:
      'The timeless signature that started our tropical journey — Central Highlands passion fruit crafted with low-temperature drying technology.',
    fullDescription:
      'Soft Dried Passion Fruit is one of our very first products and remains our ultimate signature product, deeply loved by both domestic and international markets. Featuring an optimal tender, chewy texture and a naturally gentle flavor, this innovative snack is highly favored by those seeking a unique, premium tropical dried fruit experience.',
    ingredients:
      'Passion fruit (93.3%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid - INS 330), antioxidant (sodium metabisulfite - INS 223).',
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
    origin: 'Vietnam',
  },
  'prod-vo-buoi': {
    name: 'Essential-Oil Soft-Dried Pomelo Peel',
    shortDescription:
      'Green-skin pomelo peel debittered carefully to keep natural citrus oils and soothing chewiness.',
    fullDescription:
      'Using aromatic Ben Tre green-skin pomelo peel, our gentle debittering and low-heat drying process preserves natural citrus essential oils, delivering a mildly sweet, cooling finish rich in natural fiber.',
    ingredients:
      'Fresh green-skin pomelo peel (85%), rock sugar / refined cane sugar.',
    highlights: [
      'Retains soothing natural pomelo essential oil aroma',
      'Tender, chewy strips with zero harsh bitterness',
      'Low-calorie snack ideal alongside hot tea',
    ],
    packagingSpecs: 'PET jar 200g, Zip pouch 250g, 500g · 5kg wholesale carton',
    storageInfo: 'Keep tightly sealed in a cool place. Shelf life: 9 months.',
    origin: 'Ben Tre, Vietnam',
  },
  'prod-mang-cau': {
    name: 'Soft-Dried Soursop',
    shortDescription:
      'Creamy white soursop segments, silky-chewy with signature gentle tartness and sweet finish.',
    fullDescription:
      'Made from fresh Mekong Delta soursop carefully deseeded by hand and slow-dried at low temperatures to preserve vitamin C, fiber, and its beloved delicate sweet-tart profile.',
    ingredients: 'Fresh deseeded soursop flesh (90%), cane sugar (10%).',
    highlights: [
      'Silky chewy flesh with most seeds removed for convenience',
      'Balanced natural sweet-tart taste rich in vitamin C',
      'High-demand specialty product for export markets',
    ],
    packagingSpecs: 'Zip pouch 200g, 500g · Custom export packaging available',
    storageInfo:
      'Store in a cool dry place or refrigerate. Shelf life: 8 months.',
    origin: 'Mekong Delta, Vietnam',
  },
  'prod-oi-say-deo': {
    name: 'SOFT DRIED PINK GUAVA',
    shortDescription:
      'Vibrant Pink Guava: The Ultimate Vitamin C Superfruit — subtle tartness with a signature sweet aftertaste and natural pink flesh.',
    fullDescription:
      'Boasts a Vitamin C content that tops the charts (far exceeding oranges and lemons), featuring a subtle tartness followed by a characteristic sweet aftertaste once concentrated through drying.',
    ingredients:
      'Pink guava (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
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
    origin: 'Vietnam',
  },
  'prod-cam-say-deo': {
    name: 'SOFT DRIED ORANGE SLICES',
    shortDescription:
      'More than Fruit — An Intensified Orange Experience crafted from imported fresh Navel oranges with 100% edible peel and vibrant natural color.',
    fullDescription:
      'Manufactured from imported fresh Navel oranges in Vietnam, gently dehydrated to lock in intense citrus flavors, essential nutrients, and a tender peel completely free of bitterness—ideal for snacking, chocolate dipping, gourmet pastry decoration, or mixology.',
    ingredients:
      'Orange (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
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
    origin: 'Fresh oranges imported from Australia, made in Vietnam',
  },
  'prod-du-du-say-deo': {
    name: 'SOFT DRIED PAPAYA',
    shortDescription:
      'Tree-ripened, juicy, and naturally sweet — tender, melt-in-your-mouth texture with zero fibrous feel and balanced tropical flavor.',
    fullDescription:
      'Tree-ripened, juicy, and naturally sweet. Soft Dried Papaya is one of our best-selling products. This premium snack features a tender, melt-in-your-mouth texture with zero fibrous feel. Harvested at peak ripeness in rich tropical regions, it offers a beautifully balanced flavor across global markets.',
    ingredients:
      'Papaya (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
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
    origin: 'Vietnam',
  },
  'prod-mix-nhiet-doi': {
    name: 'Tropical Soft-Dried Fruit Medley',
    shortDescription:
      'Curated assortment of 5 Vietnamese specialty dried fruits (mango, pineapple, dragon fruit, jackfruit, pomelo peel).',
    fullDescription:
      'Designed for customers wishing to sample diverse Vietnamese tropical flavors or present refined corporate gifts. Each fruit variety is balanced for color, aroma, and natural taste.',
    ingredients:
      'Soft-dried mango, red dragon fruit, jackfruit, pineapple, pomelo peel, and light wildflower honey.',
    highlights: [
      'Vibrant colors and distinct flavors from 5 signature fruits',
      'Elegant packaging ready for festive and corporate gifting',
      'Private-label OEM/ODM customization supported',
    ],
    packagingSpecs: 'Gift box 500g (5 x 100g packs) · Assorted 300g pouch',
    storageInfo: 'Store in a cool, dry place. Shelf life: 8 months.',
    origin: 'Vietnam',
  },
};

export function isPineappleProductRecord(product: Product): boolean {
  if (product.id === 'prod-thom-say-deo') return true;
  if (product.fruitCategory === 'Thơm (Dứa)') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('thơm') ||
    lower.includes('thom-') ||
    lower.includes('pineapple')
  );
}

export function isJackfruitProductRecord(product: Product): boolean {
  if (product.id === 'prod-mit-say-deo') return true;
  if (product.fruitCategory === 'Mít') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('mít') ||
    lower.includes('mit-') ||
    lower.includes('jackfruit')
  );
}

function getCategoryFallbackId(product: Product): string | undefined {
  if (isPineappleProductRecord(product)) return 'prod-thom-say-deo';
  if (isJackfruitProductRecord(product)) return 'prod-mit-say-deo';
  if (product.fruitCategory === 'Thanh long') return 'prod-thanh-long';
  if (product.fruitCategory === 'Chanh dây') return 'prod-chanh-day';
  if (product.fruitCategory === 'Vỏ bưởi') return 'prod-vo-buoi';
  if (product.fruitCategory === 'Mãng cầu') return 'prod-mang-cau';
  if (product.fruitCategory === 'Ổi') return 'prod-oi-say-deo';
  if (product.fruitCategory === 'Cam') return 'prod-cam-say-deo';
  if (product.fruitCategory === 'Đu đủ') return 'prod-du-du-say-deo';
  return undefined;
}

export function getLocalizedProduct(product: Product, lang: Language): Product {
  const seed = SEED_PRODUCTS_BY_ID[product.id];
  const isSeededProduct = Boolean(seed);
  const isPineapple = isSeededProduct && isPineappleProductRecord(product);
  const isJackfruit = isSeededProduct && isJackfruitProductRecord(product);
  const categoryFallbackId = isSeededProduct
    ? getCategoryFallbackId(product)
    : undefined;
  const defaultGallery = isSeededProduct
    ? product.id === 'prod-xoai-nguyen-ban'
      ? SOFT_DRIED_MANGO_GALLERY
      : isPineapple
        ? SOFT_DRIED_PINEAPPLE_GALLERY
        : product.id === 'prod-chanh-day'
          ? SOFT_DRIED_PASSION_GALLERY
          : product.id === 'prod-oi-say-deo'
            ? [SOFT_DRIED_PINK_GUAVA_IMAGE]
            : product.id === 'prod-cam-say-deo'
              ? [SOFT_DRIED_ORANGE_IMAGE]
              : product.id === 'prod-du-du-say-deo'
                ? SOFT_DRIED_PAPAYA_GALLERY
                : isJackfruit
                  ? SOFT_DRIED_JACKFRUIT_GALLERY
                  : undefined
    : undefined;

  const isLegacyMangoRecord =
    product.id === 'prod-xoai-nguyen-ban' &&
    (!product.updatedAt ||
      Number.isNaN(Date.parse(product.updatedAt)) ||
      Date.parse(product.updatedAt) < Date.parse('2026-12-15T08:40:00.000Z') ||
      LEGACY_MANGO_IMAGES.has(product.imageUrl) ||
      product.name.trim().toLowerCase() === 'xoài sấy dẻo nguyên bản');

  const isLegacyPineappleRecord =
    isPineapple &&
    (!product.updatedAt ||
      Number.isNaN(Date.parse(product.updatedAt)) ||
      Date.parse(product.updatedAt) < Date.parse('2026-12-15T08:40:00.000Z') ||
      product.name.toLowerCase().includes('khoanh'));
  const isLegacyJackfruitRecord =
    isJackfruit &&
    (!product.updatedAt ||
      Number.isNaN(Date.parse(product.updatedAt)) ||
      Date.parse(product.updatedAt) < Date.parse('2026-12-15T08:55:00.000Z') ||
      LEGACY_JACKFRUIT_IMAGES.has(product.imageUrl) ||
      product.name.trim().toLowerCase() === 'mít nghệ sấy dẻo tự nhiên');
  const isLegacyPineappleImg =
    isPineapple &&
    (isLegacyPineappleRecord || LEGACY_PINEAPPLE_IMAGES.has(product.imageUrl));
  const isLegacyPineappleGallery =
    isPineapple &&
    (isLegacyPineappleRecord ||
      Boolean(
        product.galleryImages?.length &&
          product.galleryImages.every((u) => LEGACY_PINEAPPLE_IMAGES.has(u)),
      ));
  const isLegacyMangoImg =
    product.id === 'prod-xoai-nguyen-ban' &&
    (isLegacyMangoRecord || LEGACY_MANGO_IMAGES.has(product.imageUrl));
  const isLegacyJackfruitImg =
    isJackfruit &&
    (isLegacyJackfruitRecord || LEGACY_JACKFRUIT_IMAGES.has(product.imageUrl));
  const isLegacyJackfruitGallery =
    isJackfruit &&
    (isLegacyJackfruitRecord ||
      Boolean(
        product.galleryImages?.length &&
          product.galleryImages.every((u) => LEGACY_JACKFRUIT_IMAGES.has(u)),
      ));

  const hasCustomImage = Boolean(
    !seed ||
      (product.imageUrl &&
        product.imageUrl !== seed.imageUrl &&
        !isLegacyPineappleImg &&
        !isLegacyMangoImg &&
        !isLegacyJackfruitImg &&
        product.imageUrl !== 'botanical:default'),
  );
  const hasCustomGallery = Boolean(
    product.galleryImages &&
      product.galleryImages.length > 0 &&
      !isLegacyPineappleGallery &&
      !isLegacyMangoRecord &&
      !isLegacyJackfruitGallery &&
      (!defaultGallery ||
        JSON.stringify(product.galleryImages) !== JSON.stringify(defaultGallery)),
  );

  const resolvedImageUrl = hasCustomImage
    ? product.imageUrl
    : defaultGallery?.[0] || product.imageUrl;
  const resolvedGallery = hasCustomGallery
    ? product.galleryImages
    : hasCustomImage
      ? [
          product.imageUrl,
          ...(defaultGallery ? defaultGallery.slice(1) : []),
        ]
      : defaultGallery || product.galleryImages;

  const isLegacyRecord =
    isLegacyPineappleRecord || isLegacyMangoRecord || isLegacyJackfruitRecord;

  const isCustomized = (
    field:
      | 'name'
      | 'shortDescription'
      | 'fullDescription'
      | 'ingredients'
      | 'packagingSpecs'
      | 'storageInfo'
      | 'origin',
  ): boolean => {
    if (!seed) return true;
    if (isLegacyRecord) return false;
    return product[field].trim() !== seed[field].trim();
  };

  const defaultOrigin =
    isSeededProduct && product.id === 'prod-cam-say-deo'
      ? lang === 'en'
        ? 'Fresh oranges imported from Australia, made in Vietnam'
        : 'Cam tươi nhập khẩu từ Úc, sản xuất tại Việt Nam'
      : defaultGallery
        ? lang === 'en'
          ? 'Vietnam'
          : 'Việt Nam'
        : product.origin;

  const resolvedOrigin = isCustomized('origin')
    ? product.origin
    : defaultOrigin;

  if (lang === 'vi') {
    if (isLegacyRecord && seed) {
      return {
        ...product,
        slug: seed.slug,
        name: seed.name,
        flavor: seed.flavor,
        shortDescription: seed.shortDescription,
        fullDescription: seed.fullDescription,
        ingredients: seed.ingredients,
        highlights: seed.highlights,
        packagingSpecs: seed.packagingSpecs,
        storageInfo: seed.storageInfo,
        imageUrl: resolvedImageUrl,
        galleryImages: resolvedGallery,
        origin: resolvedOrigin,
      };
    }
    const sanitizedName = isPineapple
      ? product.name.replace(/khoanh\s*tròn/gi, 'ít đường')
      : product.name;
    return {
      ...product,
      name: sanitizedName,
      imageUrl: resolvedImageUrl,
      galleryImages: resolvedGallery,
      origin: resolvedOrigin,
    };
  }

  const override = isSeededProduct
    ? PRODUCT_EN_OVERRIDES[product.id] ||
      (categoryFallbackId ? PRODUCT_EN_OVERRIDES[categoryFallbackId] : undefined)
    : undefined;

  const shouldUseEnglishText = (
    rawVal: string,
    field:
      | 'name'
      | 'shortDescription'
      | 'fullDescription'
      | 'ingredients'
      | 'packagingSpecs'
      | 'storageInfo'
      | 'origin',
  ): boolean => {
    const trimmed = rawVal.trim();
    if (!trimmed) return false;
    if (hasVietnameseText(trimmed)) return false;
    return isCustomized(field);
  };

  const translateOriginFallback = (rawOrigin: string): string => {
    const trimmed = rawOrigin.trim();
    if (!trimmed) {
      return override?.origin || 'Vietnam';
    }
    if (!hasVietnameseText(trimmed)) {
      return trimmed;
    }
    if (override?.origin) {
      return override.origin;
    }
    return trimmed
      .replace(/Việt Nam/gi, 'Vietnam')
      .replace(/Đồng bằng Sông Cửu Long/gi, 'Mekong Delta');
  };

  const explicitNameEn = product.nameEn?.trim();
  const explicitShortEn = product.shortDescriptionEn?.trim();
  const explicitFullEn = product.fullDescriptionEn?.trim();
  const explicitIngredientsEn = product.ingredientsEn?.trim();
  const explicitHighlightsEn =
    product.highlightsEn && product.highlightsEn.length > 0
      ? product.highlightsEn
      : undefined;
  const explicitPackagingEn = product.packagingSpecsEn?.trim();
  const explicitStorageEn = product.storageInfoEn?.trim();
  const explicitOriginEn = product.originEn?.trim();
  const explicitPriceUnitEn = product.priceUnitEn?.trim();

  if (!override) {
    return {
      ...product,
      name: explicitNameEn || product.name,
      shortDescription: explicitShortEn || product.shortDescription,
      fullDescription: explicitFullEn || product.fullDescription,
      ingredients: explicitIngredientsEn ?? product.ingredients,
      highlights: explicitHighlightsEn || product.highlights,
      packagingSpecs: explicitPackagingEn || product.packagingSpecs,
      storageInfo: explicitStorageEn || product.storageInfo,
      imageUrl: resolvedImageUrl,
      galleryImages: resolvedGallery,
      origin: explicitOriginEn || translateOriginFallback(resolvedOrigin),
      priceUnit: explicitPriceUnitEn || translatePriceUnit(product.priceUnit, 'en'),
    };
  }

  const hasCustomEnglishHighlights =
    product.highlights.length > 0 &&
    !isLegacyRecord &&
    product.highlights.every((h) => !hasVietnameseText(h)) &&
    (!seed || JSON.stringify(product.highlights) !== JSON.stringify(seed.highlights));

  return {
    ...product,
    name:
      explicitNameEn ||
      (shouldUseEnglishText(product.name, 'name')
        ? product.name
        : override.name),
    shortDescription:
      explicitShortEn ||
      (shouldUseEnglishText(product.shortDescription, 'shortDescription')
        ? product.shortDescription
        : override.shortDescription),
    fullDescription:
      explicitFullEn ||
      (shouldUseEnglishText(product.fullDescription, 'fullDescription')
        ? product.fullDescription
        : override.fullDescription),
    ingredients:
      explicitIngredientsEn ||
      (shouldUseEnglishText(product.ingredients, 'ingredients')
        ? product.ingredients
        : (override.ingredients ?? '')),
    highlights:
      explicitHighlightsEn ||
      (hasCustomEnglishHighlights ? product.highlights : override.highlights),
    packagingSpecs:
      explicitPackagingEn ||
      (shouldUseEnglishText(product.packagingSpecs, 'packagingSpecs')
        ? product.packagingSpecs
        : override.packagingSpecs),
    storageInfo:
      explicitStorageEn ||
      (shouldUseEnglishText(product.storageInfo, 'storageInfo')
        ? product.storageInfo
        : override.storageInfo),
    origin:
      explicitOriginEn ||
      (shouldUseEnglishText(resolvedOrigin, 'origin')
        ? resolvedOrigin
        : override.origin || translateOriginFallback(resolvedOrigin)),
    imageUrl: resolvedImageUrl,
    galleryImages: resolvedGallery,
    priceUnit: explicitPriceUnitEn || translatePriceUnit(product.priceUnit, 'en'),
  };
}

export function getLocalizedCompany(
  company: CompanyInfo,
  lang: Language,
): CompanyInfo {
  if (lang === 'vi') return company;

  const norm = (val: string) =>
    val
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();

  const nameNorm = norm(company.companyName);
  const isVietnameseName =
    !company.companyName.trim() ||
    hasVietnameseText(company.companyName) ||
    nameNorm.includes('cong ty tnhh le trung thien');

  const sloganNorm = norm(company.slogan);
  const isVietnameseSlogan =
    !company.slogan.trim() ||
    hasVietnameseText(company.slogan) ||
    sloganNorm.includes('luu giu gia tri thien nhien') ||
    sloganNorm.includes('tinh hoa trai cay viet');

  const addressNorm = norm(company.address);
  const isDefaultVietnameseAddress =
    !company.address.trim() ||
    addressNorm.includes('450 nguyen xien') ||
    hasVietnameseText(company.address);

  const hoursNorm = norm(company.businessHours);
  const isVietnameseHours =
    !company.businessHours.trim() ||
    hoursNorm.includes('thu 2') ||
    hasVietnameseText(company.businessHours);

  const fbNorm = norm(company.facebook);
  const isVietnameseFb =
    !company.facebook.trim() ||
    fbNorm === 'dang cap nhat' ||
    hasVietnameseText(company.facebook);

  return {
    ...company,
    companyName: isVietnameseName
      ? 'LE TRUNG THIEN CO., LTD'
      : company.companyName,
    slogan: isVietnameseSlogan ? "Preserving Nature's Value" : company.slogan,
    address: isDefaultVietnameseAddress
      ? '450 Nguyen Xien St., Long Binh Ward, Ho Chi Minh City, Vietnam'
      : company.address,
    businessHours: isVietnameseHours
      ? 'Mon – Sat: 08:00 – 17:30'
      : company.businessHours,
    facebook: isVietnameseFb ? 'Updating soon' : company.facebook,
  };
}
