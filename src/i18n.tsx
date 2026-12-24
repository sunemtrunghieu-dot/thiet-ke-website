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
  '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
  '/src/assets/images/mango_bulk_pack_clean_1797300636887.jpg',
];

const LEGACY_MANGO_IMAGES = new Set([
  '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
  '/assets/aistudio/image_b9306f1c.png',
  '/assets/aistudio/image_f963ae3f.png',
  '/assets/aistudio/image_75c772dd.png',
]);

const UNSWEETENED_MANGO_GALLERY = [
  '/src/assets/images/mango_bowl_clean_1797300634770.jpg',
  '/src/assets/images/mango_slices_clean_1797300633774.jpg',
];

const LEGACY_UNSWEETENED_MANGO_IMAGES = new Set([
  '/assets/aistudio/image_402ef141.png',
]);

const LEGACY_MANGO_GALLERY_WATERMARKED = new Set([
  '/assets/aistudio/image_b9306f1c.png',
  '/assets/aistudio/image_f963ae3f.png',
  '/assets/aistudio/image_75c772dd.png',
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

const LEGACY_PASSION_IMAGES = new Set([
  'botanical:chanh-day',
  '/assets/aistudio/image_4abe4afc.png',
]);

const SOFT_DRIED_POMELO_IMAGE =
  '/src/assets/images/pomelo_peel_bowl_clean_1797576568908.jpg';
const LEGACY_POMELO_IMAGES = new Set([
  'botanical:vo-buoi',
  '/assets/aistudio/image_633a53c1.png',
]);

const SOFT_DRIED_MIX_IMAGE =
  '/src/assets/images/mix_fruits_bowl_clean_1797576571330.jpg';
const LEGACY_MIX_IMAGES = new Set([
  '/src/assets/images/hero_le_trung_thien_1796193456495.jpg',
  '/assets/aistudio/image_5c86157b.png',
  '/assets/aistudio/image_93e970b7.png',
]);

const SOFT_DRIED_SOURSOP_IMAGE =
  '/src/assets/images/soursop_bowl_clean_1797576570963.jpg';
const LEGACY_SOURSOP_IMAGES = new Set([
  'botanical:mang-cau',
  '/assets/aistudio/image_43659584.png',
]);

const SOFT_DRIED_RED_DRAGON_GALLERY = [
  '/src/assets/images/red_dragon_bowl_clean_1797576572164.jpg',
  '/src/assets/images/red_dragon_slices_clean_1797576572540.jpg',
  '/src/assets/images/red_dragon_packs_clean_1797576573196.jpg',
];
const LEGACY_RED_DRAGON_IMAGES = new Set([
  '/src/assets/images/product_thanh_long_say_deo_1796193456071.jpg',
  '/assets/aistudio/image_696fecb9.png',
  '/assets/aistudio/image_289d8fcb.png',
  '/assets/aistudio/image_e1b3241a.png',
]);

const SOFT_DRIED_WHITE_DRAGON_IMAGE = '/assets/aistudio/image_b64c9796.png';

const SOFT_DRIED_PINK_GUAVA_IMAGE = '/assets/aistudio/image_78bbfaaf.png';
const SOFT_DRIED_WHITE_GUAVA_GALLERY = [
  '/src/assets/images/white_guava_bowl_clean_1797578621000.jpg',
  '/src/assets/images/white_guava_orchard_clean_1797578620335.jpg',
];
const LEGACY_WHITE_GUAVA_IMAGES = new Set([
  '/assets/aistudio/image_a26d8677.png',
  '/assets/aistudio/image_9c829bac.png',
]);
const SOFT_DRIED_ORANGE_IMAGE =
  '/src/assets/images/orange_bowl_clean_1797303604660.jpg';
const SOFT_DRIED_ORANGE_GALLERY = [
  SOFT_DRIED_ORANGE_IMAGE,
  '/assets/aistudio/image_78897620.png',
];
const POMELO_PASSION_IMAGE = '/assets/aistudio/image_53d4aaa1.png';
const SOFT_DRIED_PAPAYA_GALLERY = [
  '/src/assets/images/papaya_bowl_clean_1797312262501.jpg',
  '/src/assets/images/papaya_pile_clean_1797312265901.jpg',
  '/src/assets/images/papaya_tray_clean_1797312263882.jpg',
];
const LEGACY_SOFT_DRIED_PAPAYA_IMAGES = new Set([
  '/assets/aistudio/image_2d7ab1d7.png',
  '/assets/aistudio/image_698c9fcc.png',
  '/assets/aistudio/image_6655c920.png',
]);
const SOFT_DRIED_JACKFRUIT_GALLERY = [
  '/src/assets/images/jackfruit_bowl_clean_1797312731063.jpg',
  '/src/assets/images/jackfruit_racks_yellow_clean_1797312729152.jpg',
  '/src/assets/images/jackfruit_racks_amber_clean_1797312729467.jpg',
];

const SOFT_DRIED_COCONUT_CHIPS_GALLERY = [
  '/src/assets/images/coconut_chips_bowl_clean_1797577258503.jpg',
  '/src/assets/images/coconut_chips_slices_clean_1797577259905.jpg',
];

const UNSWEETENED_BANANA_IMAGE =
  '/src/assets/images/banana_unsweetened_bowl_clean_1797845247963.jpg';
const LEGACY_UNSWEETENED_BANANA_IMAGES = new Set([
  '/assets/aistudio/image_34b90065.png',
]);

const MANGO_BAR_GALLERY = [
  '/src/assets/images/mango_bar_tray_clean_1797845248881.jpg',
  '/src/assets/images/mango_bar_wrapped_clean_1797845248454.jpg',
  '/src/assets/images/mango_bar_nuts_wrapped_clean_1797845250516.jpg',
];
const LEGACY_MANGO_BAR_IMAGES = new Set([
  '/assets/aistudio/image_b783f58b.png',
  '/assets/aistudio/image_37ae56bb.png',
  '/assets/aistudio/image_7eff1075.png',
]);

const PASSION_BAR_IMAGE =
  '/src/assets/images/passion_fruit_bar_tray_clean_1797919478718.jpg';
const LEGACY_PASSION_BAR_IMAGES = new Set([
  '/assets/aistudio/image_dca2f6b1.png',
]);

const GUAVA_BAR_IMAGE = '/assets/aistudio/image_62da50d9.png';

const RED_DRAGON_BAR_IMAGE =
  '/src/assets/images/red_dragon_bar_tray_clean_1797920680895.jpg';
const LEGACY_RED_DRAGON_BAR_IMAGES = new Set([
  '/assets/aistudio/image_cf3f691e.png',
]);

const PAPAYA_BAR_IMAGE =
  '/src/assets/images/papaya_bar_tray_clean_1797921632405.jpg';
const LEGACY_PAPAYA_BAR_IMAGES = new Set([
  '/assets/aistudio/image_402df185.png',
]);

const JACKFRUIT_BAR_IMAGE = '/assets/aistudio/image_da24e276.png';

const PINEAPPLE_BAR_IMAGE =
  '/src/assets/images/pineapple_bar_tray_clean_1797923118706.jpg';
const LEGACY_PINEAPPLE_BAR_IMAGES = new Set([
  '/assets/aistudio/image_7eca5e31.png',
]);

const CHOCO_BANANA_GALLERY = [
  '/assets/aistudio/image_ff07ead0.png',
  '/assets/aistudio/image_48ac3d97.png',
  '/assets/aistudio/image_d0195830.png',
];

const CHOCO_MANGO_GALLERY = [
  '/assets/aistudio/image_fa13bcbb.png',
  '/assets/aistudio/image_b8bbe99c.png',
];

const CHOCO_CUT_MANGO_GALLERY = [
  '/assets/aistudio/image_62565284.png',
  '/assets/aistudio/image_63cce76d.png',
];

const CHOCO_ORANGE_GALLERY = [
  '/assets/aistudio/image_a54cacb0.png',
  '/assets/aistudio/image_df4c0d96.png',
];

const CHOCO_CUT_ORANGE_GALLERY = [
  '/assets/aistudio/image_3cfd2827.png',
  '/assets/aistudio/image_f8268aaa.png',
];

const CHOCO_PINEAPPLE_GALLERY = [
  '/assets/aistudio/image_0ba347d9.png',
  '/assets/aistudio/image_17623e8e.png',
];

const CHOCO_CUT_PINEAPPLE_GALLERY = ['/assets/aistudio/image_c11ebb08.png'];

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
  'prod-xoai-khong-duong': {
    name: 'SOFT DRIED UNSWEETENED MANGO',
    shortDescription:
      'Pure 100% ripe Mekong Delta mango flesh — zero added refined sugar, gently heat-pump dried to preserve natural golden color and tropical aroma.',
    fullDescription:
      'Le Trung Thien Soft Dried Unsweetened Mango is crafted from carefully selected ripe Vietnamese mangoes grown in the Mekong Delta using advanced low-temperature heat-pump drying. With zero added refined sugar, each tender, chewy slice preserves the fruit’s pure sweet-tart taste, vibrant golden hue, and rich vitamins A, C, E, potassium, and dietary fiber — ideal for health-conscious consumers and clean-label assortments.',
    ingredients:
      'Fresh mango flesh (100%), and antioxidant (sodium metabisulfite – INS 223) is optional. No added refined sugar.',
    highlights: [
      '100% pure sweetness from naturally ripe mango with zero added refined sugar',
      'Low-temperature heat-pump drying locks in golden color, aroma, and essential nutrients',
      'Naturally rich in soluble & insoluble fiber, vitamins A, C, E, antioxidants, and potassium',
      'Retail OEM/ODM bags and 20 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-mango-bar': {
    name: 'MANGO BAR',
    shortDescription:
      'Made from 95% real ripe mango blended and pressed into a smooth, tender, chewy bar — bright tropical sweetness in an easy-to-carry format.',
    fullDescription:
      'Le Trung Thien Mango Bar is crafted from 95% real sun-ripened Vietnamese mangoes, smoothly blended and gently pressed into a tender, chewy fruit bar. Designed for on-the-go convenience and portion control (15 g or 30 g per bar), each individually wrapped piece delivers authentic bright tangy-sweet tropical flavor. Rich in soluble and insoluble dietary fiber, natural vitamins, and antioxidants, it makes a wholesome everyday snack for active lifestyles.',
    ingredients:
      'Mango (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'Crafted from 95% real ripe mango pressed into a smooth, chewy bar',
      'Individually wrapped single-serve bars (15 g or 30 g) for portion control and on-the-go convenience',
      'Rich in soluble and insoluble dietary fiber, vitamins A and C, minerals, and antioxidants',
      'Clear PET retail packs, OEM/ODM custom branding, and 10 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: 15 g or 30 g bars in clear PET bags or OEM/ODM private label · Bulk packing: Carton 10 kg with individually wrapped bars',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-thanh-long': {
    name: 'All-Natural Soft Dried Red Dragon Fruit (No Added Sugar)',
    shortDescription:
      'Intensely Red. Naturally Bold. Purely Fruit — Made from fresh red-fleshed dragon fruit with no added sugar, bold flavor, and vibrant magenta hue.',
    fullDescription:
      'Intensely Red. Naturally Bold. Purely Fruit. Made from fresh red-fleshed dragon fruit with gentle low-temperature dehydration, retaining a stunning magenta hue, bolder tropical flavor than white varieties, and tiny seeds packed with essential fatty acids and fiber.',
    ingredients:
      'Red dragon fruit flesh (100%), and antioxidant (sodium metabisulfite – INS 223) is optional.',
    highlights: [
      'Intense Color & Flavor: Bolder taste than the white variety with a stunning, naturally vibrant magenta hue',
      '100% Pure & Concentrated: Made from fresh red-fleshed dragon fruit with no added sugar or artificial additives',
      'Functional Crunch: Tiny seeds provide an engaging texture packed with essential fatty acids and fiber',
      'Certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-thanh-long-trang': {
    name: 'No Added Sugar Soft Dried White Dragon Fruit',
    shortDescription:
      'Concentrated by Nature, Unsweetened by Choice! Crafted with zero artificial additives from fresh white-fleshed dragon fruit for a pure, guilt-free snack.',
    fullDescription:
      'Concentrated by Nature, Unsweetened by Choice! Crafted with zero artificial additives, this unsweetened white-fleshed dragon fruit delivers a pure, typical taste with a concentrated yield of less than 10%, paired with an engaging crunch from tiny seeds rich in dietary fiber and essential fatty acids.',
    ingredients:
      'White dragon fruit flesh (100%) — no added sugar, zero artificial additives.',
    highlights: [
      'No Added Sugar: All-Natural Soft Dried White Dragon Fruit',
      'Concentrated Essence: Highly Concentrated Nutrient Profile with <10% drying yield',
      'Born from Contrast: Harvested from sun-drenched, arid regions with crisp refreshing balance',
      'Functional Crunch: Tiny seeds supply dietary fiber and essential fatty acids',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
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
  'prod-passion-fruit-bar': {
    name: 'PASSION FRUIT BAR',
    shortDescription:
      'Made from 93.3% real passion fruit blended and pressed into a compact, chewy bar — bold tangy-sweet aroma rich in vitamin C and fiber.',
    fullDescription:
      'Le Trung Thien Passion Fruit Bar is crafted from 93.3% real Central Highlands passion fruit, finely blended and gently pressed into a tender, chewy fruit bar. Designed for effortless portability and portion control, every bar retains the vibrant aroma, sweet-tart flavor, and natural reddish-amber color of fresh passion fruit. Rich in dietary fiber, vitamin C, and antioxidants, it supports digestion, immunity, and everyday skin and eye vitality.',
    ingredients:
      'Passion fruit (93.3%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'Crafted from 93.3% real passion fruit finely blended and pressed into a chewy bar',
      'Compact individually wrapped single-serve bars (15 g or 30 g) for easy portion control and portability',
      'Rich in dietary fiber, vitamin C, and antioxidants supporting digestion, immunity, eyes, skin, and liver health',
      'Clear PET retail packs, OEM/ODM custom branding, and 10 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: 15 g or 30 g bars in clear PET bags or OEM/ODM private label · Bulk packing: Carton 10 kg with individually wrapped bars',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-vo-buoi': {
    name: 'PREMIUM SOFT DRIED POMELO PEEL',
    shortDescription:
      'One Bite to Believe, Too Good to Forget — zesty & refreshing natural essential oils, balanced tangy-sweet taste, and fiber-rich wellness snack.',
    fullDescription:
      'For centuries, pomelo peel has been valued in traditional medicine and widely used as an ingredient in vegetarian cuisine. Le Trung Thien is proud to be one of the few producers in Vietnam manufacturing Soft Dried Pomelo Peel through a special processing method developed in collaboration with a VLIR-UOS (Belgium) funded research project, creating a natural product with a pleasantly tangy-sweet flavor and refreshing citrus aroma.',
    ingredients:
      'Pomelo peel (87.7%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), and antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'Asian & Global Appeal: Beloved by Asian consumers and adventurous European foodies',
      'A Surprisingly Addictive Trial: Perfect balance of chewiness, sweetness, and sub-tart notes',
      'Zesty & Refreshing Essential Oils: Packed with natural essential oils for an invigoratingly cool sensation',
      'Fiber-Rich Functional Snack: Abundant in dietary fiber, pectin, and protective antioxidants',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 12 kg (4 kg × 3 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-vo-buoi-chanh-day': {
    name: 'SOFT DRIED POMELO PEEL WITH PASSION FRUIT',
    shortDescription:
      'A refreshing fusion of fiber-rich, aromatic pomelo peel infused with tangy natural passion fruit juice and gentle low-sugar chewiness.',
    fullDescription:
      'Le Trung Thien Soft Dried Pomelo Peel with Passion Fruit blends carefully selected Vietnamese pomelo peel—naturally rich in pectin, dietary fiber, and naringin flavonoids—with the vibrant, tangy aroma of real passion fruit juice. Crafted using advanced drying technology developed from a collaborative research project funded by VLIR-UOS (Belgium), each piece delivers a tender chewy texture, balanced sweet-tart flavor, and refreshing essential oils.',
    ingredients:
      'Pomelo peel (87.7%), passion fruit juice, sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), and antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'Crafted from 87.7% pomelo peel infused with real passion fruit juice for a bright sweet-tart flavor',
      'Rich in dietary fiber, pectin, and polyphenols (naringin) to support digestion and heart health',
      'Enhanced with natural passion fruit vitamins and tropical citrus aroma to support immunity',
      'Available in retail OEM/ODM zipper or kraft bags and 12 kg export bulk cartons',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags, jars/boxes (OEM/ODM) · Bulk packing: Carton 12 kg (4 kg × 3 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-mang-cau': {
    name: 'SOFT DRIED SOURSOP | GRAVIOLA',
    shortDescription:
      'Lightly Sweetened. Unmistakably Exotic — celebrated superfruit with balanced flavor, soft chewy luxury texture, and full B2B & OEM readiness.',
    fullDescription:
      'Lightly Sweetened. Unmistakably Exotic. Soft Dried Soursop preserves the essential nutrients of fresh soursop with a complex blend of citrus, strawberry, and pineapple notes lightly sweetened to balance its natural tartness.',
    ingredients:
      'Soursop (95.7%), sugar (including white sugar and dextrose monohydrate), salt, acidity regulator (citric acid – INS 330), and antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'Anticancer Reputation: Widely celebrated as a powerful superfruit with exceptional wellness benefits',
      'Balanced Flavor: Lightly sweetened to balance and enhance the soursop’s naturally exotic, captivating taste',
      'Luxury Choice: Crafted with precise moisture control for a soft, chewy gourmet snack',
      'B2B & OEM Ready: Flexible bulk 20 kg supply and private label certified by BRCGS, IFS, ISO 22000, Halal, Kosher, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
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
  'prod-oi-trang-say-deo': {
    name: 'SOFT DRIED WHITE GUAVA',
    shortDescription:
      'The Ultimate Vitamin C Superfruit, Naturally Concentrated — top-tier Vitamin C content, subtle tartness with a signature sweet aftertaste, and exciting market novelty.',
    fullDescription:
      'Premium dried white guava offers a Vitamin C content that tops the charts (far exceeding oranges and lemons). This tropical fruit features a unique flavor profile with a subtle tartness followed by a characteristic sweet aftertaste once concentrated through drying, offering a refreshing novelty that is bound to spark curiosity in the EU and US markets.',
    ingredients:
      'White guava (95%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'Top-tier Vitamin C content: Far surpassing oranges and lemons',
      'Distinctive flavor profile: A subtle tartness with a signature sweet aftertaste once dried and concentrated',
      'Market novelty: An exciting new flavor that sparks high curiosity in the EU and US markets',
      'Retail OEM/ODM bags and 20 kg bulk wholesale cartons available',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-guava-bar': {
    name: 'GUAVA BAR',
    shortDescription:
      'Crafted from 95% real tropical guava into a chewy, vitamin C–rich fruit bar with subtle tartness, sweet aftertaste, and individually wrapped convenience.',
    fullDescription:
      'Le Trung Thien Guava Bar is crafted from 95% real guava gently blended and pressed into a compact, chewy fruit bar. Naturally packed with Vitamin C, polyphenols, carotenoids, and dietary fiber, it delivers a refreshing tropical taste in an individually wrapped grab-and-go portion ideal for retail OEM/ODM and bulk export.',
    ingredients:
      'Guava (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'High Vitamin C content supporting immunity and collagen production for skin elasticity',
      'Polyphenols & carotenoids act as antioxidants helping slow skin aging',
      'Rich in dietary fiber and micronutrients for digestive, endocrine, and metabolic health',
      'Individually wrapped 15g or 30g single-serve bars and 10 kg bulk export cartons',
    ],
    packagingSpecs:
      'Retail packaging: Single-serve 15 g or 30 g bars in clear PET bags (OEM/ODM) · Bulk packing: Carton 10 kg (individually wrapped bars)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-red-dragon-fruit-bar': {
    name: 'RED DRAGON FRUIT BAR',
    shortDescription:
      'Crafted from 99.9% real red dragon fruit flesh gently pressed with tiny natural seeds intact — rich in betalains, omega-3/9, fiber, and prebiotics.',
    fullDescription:
      'Le Trung Thien Red Dragon Fruit Bar is crafted from 99.9% real Vietnamese red dragon fruit flesh, blended and gently pressed to keep its tiny black seeds and delicate natural aroma intact. It delivers a soft, chewy texture with a subtle seed crunch, striking natural magenta color, and light refreshing sweetness in an individually wrapped grab-and-go bar.',
    ingredients:
      'Red dragon fruit flesh (99.9%), antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      '99.9% real red dragon fruit flesh with vibrant natural color and subtle crunch from tiny seeds',
      'Supports heart health with betalains, omega-3 & omega-9 fatty acids, monounsaturated fats, and flavonoids',
      'Promotes digestive balance with high dietary fiber and natural prebiotics',
      'Individually wrapped 15g or 30g single-serve bars and 10 kg bulk export cartons',
    ],
    packagingSpecs:
      'Retail packaging: Single-serve 15 g or 30 g bars in clear PET bags (OEM/ODM) · Bulk packing: Carton 10 kg (individually wrapped bars)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-papaya-bar': {
    name: 'PAPAYA BAR',
    shortDescription:
      'Crafted from 95% real ripe papaya into a soft, chewy fruit bar with gentle tropical sweetness — rich in vitamins A & C, lycopene, potassium, and papain.',
    fullDescription:
      'Le Trung Thien Papaya Bar is crafted from 95% real Vietnamese ripe papaya, finely blended and gently pressed into a tender, chewy fruit bar with a vibrant coral-orange hue. Naturally rich in beta-carotene (Vitamin A), Vitamin C, lycopene, potassium, and papain, it supports eye health, immunity, inflammation balance, and digestion in a convenient individually wrapped format.',
    ingredients:
      'Papaya (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      '95% real ripe papaya with vibrant natural coral-orange color and soothing tropical sweetness',
      'Supports healthy vision with beta-carotene (Vitamin A) protecting eyes from oxidative stress',
      'Strengthens immunity and reduces inflammation with Vitamin C, lycopene, and natural papain enzyme',
      'Individually wrapped 15g or 30g single-serve bars and 10 kg bulk export cartons',
    ],
    packagingSpecs:
      'Retail packaging: Single-serve 15 g or 30 g bars in clear PET bags (OEM/ODM) · Bulk packing: Carton 10 kg (individually wrapped bars)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-jackfruit-bar': {
    name: 'JACKFRUIT BAR',
    shortDescription:
      'Crafted from 95% real golden ripe jackfruit into a chewy, aromatic fruit bar — rich in potassium, fiber, vitamin C, flavonoids, and lignans.',
    fullDescription:
      'Le Trung Thien Jackfruit Bar is crafted from 95% real Vietnamese ripe jackfruit, blended and gently pressed into a golden-orange chewy bar packed with fragrant tropical aroma and naturally rich sweetness. Made without sulfites, it offers everyday heart, digestive, and anti-inflammatory benefits in an individually wrapped single-serve snack format.',
    ingredients:
      'Jackfruit (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330).',
    highlights: [
      '95% real ripe jackfruit with vibrant natural golden-orange color and rich aroma',
      'Supports cardiovascular health with potassium, fiber, and antioxidants',
      'Aids digestion, promotes satiety, and reduces inflammation with flavonoids & lignans',
      'Individually wrapped 15g or 30g single-serve bars and 10 kg bulk export cartons',
    ],
    packagingSpecs:
      'Retail packaging: Single-serve 15 g or 30 g bars in clear PET bags (OEM/ODM) · Bulk packing: Carton 10 kg (individually wrapped bars)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-pineapple-bar': {
    name: 'PINEAPPLE BAR',
    shortDescription:
      'Crafted from 95% real ripe pineapple into a golden-amber chewy fruit bar with balanced sweet-tart flavor — rich in bromelain, Vitamin C, and manganese.',
    fullDescription:
      'Le Trung Thien Pineapple Bar is crafted from 95% real Vietnamese ripe pineapple, blended and gently pressed into a golden-amber chewy bar with tender pineapple fibers and lively sweet-tart flavor. Naturally rich in Vitamin C, manganese, and bromelain, it supports digestion, tissue recovery, anti-inflammatory balance, and joint comfort in a convenient individually wrapped format.',
    ingredients:
      'Pineapple (95%), sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      '95% real ripe pineapple with vibrant golden-amber color and balanced sweet-tart taste',
      'Rich in bromelain, Vitamin C, and manganese supporting tissue repair and muscle recovery',
      'Natural anti-inflammatory enzyme aids protein digestion and relieves joint discomfort',
      'Individually wrapped 15g or 30g single-serve bars and 10 kg bulk export cartons',
    ],
    packagingSpecs:
      'Retail packaging: Single-serve 15 g or 30 g bars in clear PET bags (OEM/ODM) · Bulk packing: Carton 10 kg (individually wrapped bars)',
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
    name: '"MIX" SOFT DRIED FRUITS',
    shortDescription:
      'A dynamic medley of tropical favorites including mango, jackfruit, pineapple, passion fruit, and papaya — vibrant taste and natural goodness in every bite.',
    fullDescription:
      '"Mix" Soft Dried Fruit is a dynamic medley of tropical favorites including mango, jackfruit, pineapple, passion fruit, and papaya. Each piece contributes its own sweetness, fragrance, and texture, creating a lively blend that excites the senses. Bursting with natural goodness and variety, this mix offers a joyful snacking experience for those who love diversity and the vibrant taste of the tropics.',
    ingredients:
      'Mango (18.6%), Jackfruit (18.9%), Pineapple (18.0%), Passion fruit (18.7%), Papaya (18.9%), sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), and antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      'Dynamic medley of mango, jackfruit, pineapple, passion fruit, and papaya',
      'Balanced vitamins, minerals, dietary fiber, and protective plant antioxidants',
      'Retail OEM/ODM bags and 20 kg bulk wholesale cartons (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
      'Certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-dua-say-gion': {
    name: 'CRISPY COCONUT CHIPS',
    shortDescription:
      '100% Oil-Free Baked Coconut Chips — crafted through a special drying process instead of frying for an airy crunch, rich tropical aroma, natural MCT fats, and dietary fiber.',
    fullDescription:
      'Unlike deep-fried or vacuum-fried coconut snacks, Le Trung Thien Crispy Coconut Chips are baked through a special 100% oil-free drying process. This achieves an irresistibly light crunch and natural nutty sweetness from 92.2% fresh Vietnamese coconut flesh, rich in Medium-Chain Triglycerides (MCTs) and dietary fiber.',
    ingredients:
      'Coconut flesh (92.2%), sugar (including white sugar and dextrose monohydrate), salt, antioxidant (sodium metabisulfite – INS 223).',
    highlights: [
      '100% Oil-Free Baked: Crafted through a special drying procedure instead of deep-frying or vacuum-frying',
      'Snappy, non-greasy crunch bursting with authentic tropical coconut aroma from 92.2% coconut flesh',
      'Naturally rich in healthy MCT fatty acids and dietary fiber',
      'Enjoy as a direct snack or crispy topping for yogurt, ice cream, cereals, salads, and trail mixes',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Master carton 12 kg with inner PE bags',
    storageInfo:
      '12 months from manufacturing date. Store in a cool, dry place and avoid direct sunlight; seal tightly after opening to keep crispness.',
    origin: 'Vietnam',
  },
  'prod-chuoi-khong-duong': {
    name: 'SOFT DRIED BANANA (NO ADDED SUGAR)',
    shortDescription:
      'Pure naturally ripe banana — zero added sugar, gently dried at low temperatures to preserve a tender chewy texture, mellow sweetness, and rich potassium.',
    fullDescription:
      'Le Trung Thien Soft Dried Banana (No Added Sugar) is crafted from carefully selected ripe Vietnamese bananas using advanced low-temperature dehydration technology. With zero added refined sugar or artificial sweeteners, every piece concentrates pure mellow sweetness, classic banana aroma, and a soft chewy bite. Naturally rich in potassium, vitamin B6, vitamin C, and prebiotic fiber, it is a wholesome everyday snack and sustained natural energy source.',
    ingredients:
      'Fresh ripe banana (99.9%–100%), antioxidant (sodium metabisulfite – INS 223, optional). No added sugar.',
    highlights: [
      'Zero added refined sugar — concentrates pure natural sweetness from ripe bananas',
      'Soft, chewy texture and rich banana aroma preserved via low-temperature gentle drying',
      'Naturally rich in potassium, vitamin B6, vitamin C, and prebiotic fiber for immunity, heart, gut, and stamina',
      'Retail OEM/ODM bags and 20 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-chuoi-socola': {
    name: 'CHOCOLATE DIPPED DRIED BANANA',
    shortDescription:
      'A refined reinterpretation of a traditional tropical snack — gently dried ripe bananas dipped halfway in pure dark chocolate (32%).',
    fullDescription:
      'CHOCOLATE DIPPED DRIED BANANA is a refined reinterpretation of a traditional tropical snack. Le Trung Thien’s R&D team carefully selected ripe bananas, gently dried to maintain their creamy texture and natural sweetness, then dipped halfway in fine dark chocolate. The result is a comforting yet sophisticated fusion of flavor — smooth, sweet, and delicately nutty. This modern creation transforms a familiar favorite into an artisanal experience that blends nostalgia with innovation, ideal for dessert lovers seeking something both new and authentic.',
    ingredients:
      'Soft dried banana (68%) (banana, antioxidant (sodium metabisulfite – INS 223)); Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).',
    highlights: [
      'Balanced pairing of soft dried banana (68%) and pure dark chocolate (32%)',
      'Smooth, sweet, and delicately nutty artisanal flavor profile with natural vanilla',
      'Rich in vitamin B6, vitamin C, potassium, resistant starch, and prebiotic fiber',
      'Retail OEM/ODM bags and 20 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-xoai-socola': {
    name: 'CHOCOLATE DIPPED DRIED MANGO',
    shortDescription:
      'A refined harmony of tropical sweetness and premium indulgence — classic soft dried mango dipped halfway in smooth pure dark chocolate (32%).',
    fullDescription:
      'CHOCOLATE DIPPED DRIED MANGO is a refined harmony of tropical sweetness and premium indulgence. Le Trung Thien’s R&D team reimagined the classic soft dried mango by dipping it halfway in smooth, dark chocolate — creating a contrast between bright fruitiness and rich cocoa aroma. Each bite delivers the perfect balance of tangy mango and velvety sweetness, transforming a familiar fruit snack into a sophisticated treat.',
    ingredients:
      'Soft dried mango (68%) (mango, sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223)); Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).',
    highlights: [
      'Balanced pairing of soft dried mango (68%) and pure dark chocolate (32%)',
      'Bright tangy mango balanced with rich cocoa aroma and velvety natural vanilla sweetness',
      'Rich in vitamins A, C, and E, potassium, and soluble and insoluble dietary fiber',
      'Retail OEM/ODM bags and 20 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-xoai-cat-socola': {
    name: 'CHOCOLATE DIPPED CUT DRIED MANGO',
    shortDescription:
      'A refined harmony of tropical sweetness and premium indulgence — bite-sized cut soft dried mango dipped halfway in smooth pure dark chocolate (32%).',
    fullDescription:
      'CHOCOLATE DIPPED CUT DRIED MANGO is a refined harmony of tropical sweetness and premium indulgence. Le Trung Thien’s R&D team reimagined the classic soft dried mango in convenient bite-sized cut pieces dipped halfway in smooth, dark chocolate — creating a contrast between bright fruitiness and rich cocoa aroma. Each piece delivers the perfect balance of tangy mango and velvety sweetness, transforming a familiar fruit snack into a sophisticated treat.',
    ingredients:
      'Soft dried mango (68%) (mango, sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223)); Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).',
    highlights: [
      'Balanced pairing of bite-sized cut soft dried mango (68%) and pure dark chocolate (32%)',
      'Bright tangy mango balanced with rich cocoa aroma and velvety natural vanilla sweetness',
      'Rich in vitamins A, C, and E, potassium, and soluble and insoluble dietary fiber',
      'Retail OEM/ODM bags and 20 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-cam-socola': {
    name: 'CHOCOLATE DIPPED DRIED ORANGE',
    shortDescription:
      'Uniquely zesty and aromatic — signature dried orange slices dipped halfway in pure dark chocolate (32%) to preserve natural color and fragrance.',
    fullDescription:
      'CHOCOLATE DIPPED DRIED ORANGE — Uniquely zesty and aromatic, this product transforms our signature dried orange slices into an elegant gourmet delight. The R&D team at Le Trung Thien carefully perfected the balance between citrus tang and chocolate depth, coating only half the slice to preserve its natural color and fragrance. The interplay between slightly bitter orange peel and dark chocolate creates a sophisticated harmony of flavors. Every piece feels like a luxurious bite of sunshine wrapped in cocoa, an unexpected twist that highlights the beauty of contrasts.',
    ingredients:
      'Soft dried orange (68%) (orange, sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), and antioxidant (sodium metabisulfite – INS 223)). Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).',
    highlights: [
      'Balanced pairing of soft dried orange (68%) and pure dark chocolate (32%)',
      'Half-dipped coating preserves vibrant citrus color, peel aroma, and bittersweet contrast',
      'Navel oranges rich in vitamin C, fiber, folate, potassium, and over 60 flavonoids',
      'Retail OEM/ODM bags and 20 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-cam-cat-socola': {
    name: 'CHOCOLATE DIPPED CUT DRIED ORANGE',
    shortDescription:
      'Uniquely zesty and aromatic — bite-sized cut dried orange wedges dipped halfway in pure dark chocolate (32%) to preserve natural color and fragrance.',
    fullDescription:
      'CHOCOLATE DIPPED CUT DRIED ORANGE — Uniquely zesty and aromatic, this convenient bite-sized cut edition transforms our signature dried orange slices into an elegant gourmet delight. The R&D team at Le Trung Thien carefully perfected the balance between citrus tang and chocolate depth, coating only half each piece to preserve its natural color and fragrance. The interplay between slightly bitter orange peel and dark chocolate creates a sophisticated harmony of flavors. Every piece feels like a luxurious bite of sunshine wrapped in cocoa, an unexpected twist that highlights the beauty of contrasts.',
    ingredients:
      'Soft dried orange (68%) (orange, sugar (including white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), and antioxidant (sodium metabisulfite – INS 223)). Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).',
    highlights: [
      'Balanced pairing of bite-sized cut soft dried orange (68%) and pure dark chocolate (32%)',
      'Half-dipped coating preserves vibrant citrus color, peel aroma, and bittersweet contrast',
      'Navel oranges rich in vitamin C, fiber, folate, potassium, and over 60 flavonoids',
      'Retail OEM/ODM bags and 20 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-thom-socola': {
    name: 'CHOCOLATE DIPPED DRIED PINEAPPLE',
    shortDescription:
      'A bold evolution of traditional dried pineapple — golden slices half-dipped in pure dark chocolate (32%) for refreshing, balanced indulgence.',
    fullDescription:
      'CHOCOLATE DIPPED DRIED PINEAPPLE is a bold evolution of traditional dried pineapple, combining tropical brightness with the deep richness of dark chocolate. Each golden slice is half-dipped, allowing the pineapple’s natural acidity to blend harmoniously with the smooth bittersweet coating. The result is a refreshing yet indulgent snack — bright, juicy, and perfectly balanced. Developed by Le Trung Thien’s R&D team, this product captures the spirit of tropical sunshine and the refinement of premium confectionery in one modern creation.',
    ingredients:
      'Soft dried pineapple (68%) (pineapple, sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223)); Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).',
    highlights: [
      'Balanced pairing of soft dried pineapple (68%) and pure dark chocolate (32%)',
      'Half-dipped golden slice blends natural pineapple acidity with smooth bittersweet dark chocolate',
      'Rich in vitamin C, manganese, and bromelain enzyme supporting digestion and recovery',
      'Retail OEM/ODM bags and 20 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
  'prod-thom-cat-socola': {
    name: 'CHOCOLATE DIPPED CUT DRIED PINEAPPLE',
    shortDescription:
      'A bold evolution of traditional dried pineapple — bite-sized cut golden pieces half-dipped in pure dark chocolate (32%) for refreshing, balanced indulgence.',
    fullDescription:
      'CHOCOLATE DIPPED CUT DRIED PINEAPPLE is a bold evolution of traditional dried pineapple, combining tropical brightness with the deep richness of dark chocolate in convenient bite-sized cut pieces. Each golden piece is half-dipped, allowing the pineapple’s natural acidity to blend harmoniously with the smooth bittersweet coating. The result is a refreshing yet indulgent snack — bright, juicy, and perfectly balanced. Developed by Le Trung Thien’s R&D team, this product captures the spirit of tropical sunshine and the refinement of premium confectionery in one modern creation.',
    ingredients:
      'Soft dried pineapple (68%) (pineapple, sugar (white sugar and dextrose monohydrate), acidity regulator (citric acid – INS 330), antioxidant (sodium metabisulfite – INS 223)); Pure dark chocolate (32%) (cocoa mass, sugar, cocoa butter, emulsifier (INS 322(i)), natural flavor (vanilla)).',
    highlights: [
      'Balanced pairing of bite-sized cut soft dried pineapple (68%) and pure dark chocolate (32%)',
      'Half-dipped golden piece blends natural pineapple acidity with smooth bittersweet dark chocolate',
      'Rich in vitamin C, manganese, and bromelain enzyme supporting digestion and recovery',
      'Retail OEM/ODM bags and 20 kg bulk cartons certified BRCGS, IFS, ISO 22000, HACCP, HALAL, KOSHER, FDA, SMETA',
    ],
    packagingSpecs:
      'Retail packaging: Zipper bags, kraft paper bags (OEM/ODM) · Bulk packing: Carton 20 kg (2.5 kg × 8 PE bags; 5 kg × 4 PE bags)',
    storageInfo:
      '18 months when stored at 16–25 °C; 12 months when stored at 25–30 °C. Store in a cool, dry place and avoid direct sunlight.',
    origin: 'Vietnam',
  },
};

export function isPineappleBarProductRecord(product: Product): boolean {
  if (product.id === 'prod-pineapple-bar') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('pineapple-bar') ||
    lower.includes('pineapple bar') ||
    lower.includes('thanh dứa') ||
    lower.includes('thanh-dua') ||
    lower.includes('thanh dua') ||
    lower.includes('thanh thơm') ||
    lower.includes('thanh-thom') ||
    lower.includes('thanh thom') ||
    lower.includes('dứa bar') ||
    lower.includes('dua bar')
  );
}

export function isPineappleProductRecord(product: Product): boolean {
  if (isPineappleBarProductRecord(product)) return false;
  if (isChocoCutPineappleProductRecord(product)) return false;
  if (isChocoPineappleProductRecord(product)) return false;
  if (product.id === 'prod-thom-say-deo') return true;
  if (product.fruitCategory === 'Thơm (Dứa)') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('thơm') ||
    lower.includes('thom-') ||
    lower.includes('pineapple')
  );
}

export function isJackfruitBarProductRecord(product: Product): boolean {
  if (product.id === 'prod-jackfruit-bar') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('jackfruit-bar') ||
    lower.includes('jackfruit bar') ||
    lower.includes('thanh mít') ||
    lower.includes('thanh-mit') ||
    lower.includes('thanh mit') ||
    lower.includes('mít bar') ||
    lower.includes('mit bar')
  );
}

export function isJackfruitProductRecord(product: Product): boolean {
  if (isJackfruitBarProductRecord(product)) return false;
  if (product.id === 'prod-mit-say-deo') return true;
  if (product.fruitCategory === 'Mít') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('mít') ||
    lower.includes('mit-') ||
    lower.includes('jackfruit')
  );
}

export function isPassionFruitBarProductRecord(product: Product): boolean {
  if (product.id === 'prod-passion-fruit-bar') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('passion-fruit-bar') ||
    lower.includes('passion fruit bar') ||
    lower.includes('thanh chanh dây') ||
    lower.includes('thanh-chanh-day') ||
    lower.includes('thanh chanh day') ||
    lower.includes('chanh dây bar') ||
    lower.includes('chanh day bar')
  );
}

export function isGuavaBarProductRecord(product: Product): boolean {
  if (product.id === 'prod-guava-bar') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('guava-bar') ||
    lower.includes('guava bar') ||
    lower.includes('thanh ổi') ||
    lower.includes('thanh-oi') ||
    lower.includes('thanh oi') ||
    lower.includes('ổi bar') ||
    lower.includes('oi bar')
  );
}

export function isPomeloPassionProductRecord(product: Product): boolean {
  if (product.id === 'prod-vo-buoi-chanh-day') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  const hasPomelo =
    lower.includes('vỏ bưởi') ||
    lower.includes('vo-buoi') ||
    lower.includes('bưởi') ||
    lower.includes('buoi') ||
    lower.includes('pomelo');
  const hasPassion =
    lower.includes('chanh dây') ||
    lower.includes('chanh-day') ||
    lower.includes('chanh day') ||
    lower.includes('passion');
  return hasPomelo && hasPassion;
}

export function isPassionProductRecord(product: Product): boolean {
  if (isPassionFruitBarProductRecord(product)) return false;
  if (isPomeloPassionProductRecord(product)) return false;
  if (product.id === 'prod-chanh-day') return true;
  if (product.fruitCategory === 'Chanh dây') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('chanh dây') ||
    lower.includes('chanh-day') ||
    lower.includes('passion fruit')
  );
}

export function isPomeloProductRecord(product: Product): boolean {
  if (isPomeloPassionProductRecord(product)) return false;
  if (product.id === 'prod-vo-buoi') return true;
  if (product.fruitCategory === 'Vỏ bưởi') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('vỏ bưởi') ||
    lower.includes('vo-buoi') ||
    lower.includes('pomelo')
  );
}

export function isSoursopProductRecord(product: Product): boolean {
  if (product.id === 'prod-mang-cau') return true;
  if (product.fruitCategory === 'Mãng cầu') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('mãng cầu') ||
    lower.includes('mang-cau') ||
    lower.includes('soursop') ||
    lower.includes('graviola')
  );
}

export function isRedDragonBarProductRecord(product: Product): boolean {
  if (product.id === 'prod-red-dragon-fruit-bar') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('red-dragon-fruit-bar') ||
    lower.includes('red dragon fruit bar') ||
    lower.includes('dragon-fruit-bar') ||
    lower.includes('dragon fruit bar') ||
    lower.includes('thanh long bar') ||
    lower.includes('thanh thanh long') ||
    lower.includes('thanh-thanh-long') ||
    lower.includes('thanh-long-bar')
  );
}

export function isPapayaBarProductRecord(product: Product): boolean {
  if (product.id === 'prod-papaya-bar') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('papaya-bar') ||
    lower.includes('papaya bar') ||
    lower.includes('thanh đu đủ') ||
    lower.includes('thanh-du-du') ||
    lower.includes('thanh du du') ||
    lower.includes('đu đủ bar') ||
    lower.includes('du du bar')
  );
}

export function isWhiteDragonProductRecord(product: Product): boolean {
  if (isRedDragonBarProductRecord(product)) return false;
  if (product.id === 'prod-thanh-long-trang') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('ruột trắng') ||
    lower.includes('ruot-trang') ||
    lower.includes('thanh long trắng') ||
    lower.includes('thanh-long-trang') ||
    lower.includes('white dragon') ||
    lower.includes('white-dragon') ||
    lower.includes('white-fleshed dragon')
  );
}

export function isRedDragonProductRecord(product: Product): boolean {
  if (isRedDragonBarProductRecord(product)) return false;
  if (isWhiteDragonProductRecord(product)) return false;
  if (product.id === 'prod-thanh-long') return true;
  if (product.fruitCategory === 'Thanh long') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('thanh long') ||
    lower.includes('thanh-long') ||
    lower.includes('dragon fruit') ||
    lower.includes('red-dragon')
  );
}

export function isCoconutChipsProductRecord(product: Product): boolean {
  if (isChocoPineappleProductRecord(product)) return false;
  if (product.fruitCategory === 'Thơm (Dứa)') return false;
  if (product.id === 'prod-dua-say-gion') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  if (
    lower.includes('dứa') ||
    lower.includes('thơm') ||
    lower.includes('pineapple')
  ) {
    return false;
  }
  return (
    lower.includes('dừa sấy') ||
    lower.includes('dua-say') ||
    lower.includes('coconut chips') ||
    lower.includes('coconut-chips')
  );
}

export function isWhiteGuavaProductRecord(product: Product): boolean {
  if (isGuavaBarProductRecord(product)) return false;
  if (product.id === 'prod-oi-trang-say-deo') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('ổi trắng') ||
    lower.includes('oi-trang') ||
    lower.includes('white guava') ||
    lower.includes('white-guava')
  );
}

export function isUnsweetenedBananaProductRecord(product: Product): boolean {
  if (product.id === 'prod-chuoi-khong-duong') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  if (
    lower.includes('sô-cô-la') ||
    lower.includes('socola') ||
    lower.includes('chocolate')
  ) {
    return false;
  }
  return (
    lower.includes('soft dried banana') ||
    lower.includes('soft-dried-banana') ||
    ((lower.includes('chuối') || lower.includes('chuoi')) &&
      (lower.includes('không đường') ||
        lower.includes('khong-duong') ||
        lower.includes('khong duong') ||
        lower.includes('no added sugar') ||
        lower.includes('unsweetened')))
  );
}

export function isChocoBananaProductRecord(product: Product): boolean {
  if (isUnsweetenedBananaProductRecord(product)) return false;
  if (product.id === 'prod-chuoi-socola') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('chocolate dipped dried banana') ||
    lower.includes('chocolate-dipped-dried-banana') ||
    ((lower.includes('chuối') || lower.includes('chuoi')) &&
      (lower.includes('sô-cô-la') ||
        lower.includes('socola') ||
        lower.includes('chocolate')))
  );
}

export function isChocoCutMangoProductRecord(product: Product): boolean {
  if (product.id === 'prod-xoai-cat-socola') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('chocolate dipped cut dried mango') ||
    lower.includes('chocolate-dipped-cut-dried-mango') ||
    (lower.includes('xoài cắt') && lower.includes('sô-cô-la')) ||
    (lower.includes('xoai cat') && lower.includes('socola')) ||
    (lower.includes('xoai-cat') && lower.includes('socola'))
  );
}

export function isChocoMangoProductRecord(product: Product): boolean {
  if (isChocoCutMangoProductRecord(product)) return false;
  if (product.id === 'prod-xoai-socola') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('chocolate dipped dried mango') ||
    lower.includes('chocolate-dipped-dried-mango') ||
    (lower.includes('xoài') && lower.includes('sô-cô-la')) ||
    (lower.includes('xoai') && lower.includes('socola'))
  );
}

export function isChocoCutOrangeProductRecord(product: Product): boolean {
  if (product.id === 'prod-cam-cat-socola') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('chocolate dipped cut dried orange') ||
    lower.includes('chocolate-dipped-cut-dried-orange') ||
    (lower.includes('cam cắt') && lower.includes('sô-cô-la')) ||
    (lower.includes('cam cat') && lower.includes('socola')) ||
    (lower.includes('cam-cat') && lower.includes('socola'))
  );
}

export function isChocoOrangeProductRecord(product: Product): boolean {
  if (isChocoCutOrangeProductRecord(product)) return false;
  if (product.id === 'prod-cam-socola') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('chocolate dipped dried orange') ||
    lower.includes('chocolate-dipped-dried-orange') ||
    (lower.includes('cam') && lower.includes('sô-cô-la')) ||
    (lower.includes('cam') && lower.includes('socola'))
  );
}

export function isChocoCutPineappleProductRecord(product: Product): boolean {
  if (product.id === 'prod-thom-cat-socola') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('chocolate dipped cut dried pineapple') ||
    lower.includes('chocolate-dipped-cut-dried-pineapple') ||
    ((lower.includes('dứa cắt') ||
      lower.includes('thơm cắt') ||
      lower.includes('thom-cat')) &&
      (lower.includes('sô-cô-la') || lower.includes('socola')))
  );
}

export function isChocoPineappleProductRecord(product: Product): boolean {
  if (isChocoCutPineappleProductRecord(product)) return false;
  if (product.id === 'prod-thom-socola') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('chocolate dipped dried pineapple') ||
    lower.includes('chocolate-dipped-dried-pineapple') ||
    ((lower.includes('dứa') || lower.includes('thơm') || lower.includes('thom-')) &&
      (lower.includes('sô-cô-la') || lower.includes('socola')))
  );
}

export function isUnsweetenedMangoProductRecord(product: Product): boolean {
  if (product.id === 'prod-xoai-khong-duong') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('soft-dried-unsweetened-mango') ||
    lower.includes('unsweetened mango') ||
    ((lower.includes('xoài') || lower.includes('xoai')) &&
      (lower.includes('không đường') || lower.includes('khong-duong') || lower.includes('khong duong')))
  );
}

export function isMangoBarProductRecord(product: Product): boolean {
  if (product.id === 'prod-mango-bar') return true;
  const lower = `${product.name} ${product.slug}`.toLowerCase();
  return (
    lower.includes('mango-bar') ||
    lower.includes('mango bar') ||
    lower.includes('thanh xoài') ||
    lower.includes('thanh-xoai') ||
    lower.includes('thanh xoai')
  );
}

function getCategoryFallbackId(product: Product): string | undefined {
  if (isPineappleBarProductRecord(product)) return 'prod-pineapple-bar';
  if (isJackfruitBarProductRecord(product)) return 'prod-jackfruit-bar';
  if (isPapayaBarProductRecord(product)) return 'prod-papaya-bar';
  if (isRedDragonBarProductRecord(product)) return 'prod-red-dragon-fruit-bar';
  if (isGuavaBarProductRecord(product)) return 'prod-guava-bar';
  if (isPassionFruitBarProductRecord(product)) return 'prod-passion-fruit-bar';
  if (isMangoBarProductRecord(product)) return 'prod-mango-bar';
  if (isChocoCutPineappleProductRecord(product)) return 'prod-thom-cat-socola';
  if (isChocoPineappleProductRecord(product)) return 'prod-thom-socola';
  if (isPineappleProductRecord(product)) return 'prod-thom-say-deo';
  if (isJackfruitProductRecord(product)) return 'prod-mit-say-deo';
  if (isPomeloPassionProductRecord(product)) return 'prod-vo-buoi-chanh-day';
  if (isPassionProductRecord(product)) return 'prod-chanh-day';
  if (isPomeloProductRecord(product)) return 'prod-vo-buoi';
  if (isSoursopProductRecord(product)) return 'prod-mang-cau';
  if (isWhiteDragonProductRecord(product)) return 'prod-thanh-long-trang';
  if (isRedDragonProductRecord(product)) return 'prod-thanh-long';
  if (isCoconutChipsProductRecord(product)) return 'prod-dua-say-gion';
  if (isUnsweetenedBananaProductRecord(product)) return 'prod-chuoi-khong-duong';
  if (isChocoBananaProductRecord(product)) return 'prod-chuoi-socola';
  if (isChocoCutMangoProductRecord(product)) return 'prod-xoai-cat-socola';
  if (isChocoMangoProductRecord(product)) return 'prod-xoai-socola';
  if (isUnsweetenedMangoProductRecord(product)) return 'prod-xoai-khong-duong';
  if (isChocoCutOrangeProductRecord(product)) return 'prod-cam-cat-socola';
  if (isChocoOrangeProductRecord(product)) return 'prod-cam-socola';
  if (isWhiteGuavaProductRecord(product)) return 'prod-oi-trang-say-deo';
  if (product.fruitCategory === 'Ổi') return 'prod-oi-say-deo';
  if (product.fruitCategory === 'Cam') return 'prod-cam-say-deo';
  if (product.fruitCategory === 'Đu đủ') return 'prod-du-du-say-deo';
  return undefined;
}

export function getLocalizedProduct(product: Product, lang: Language): Product {
  const seed = SEED_PRODUCTS_BY_ID[product.id];
  const isSeededProduct = Boolean(seed);
  const isChocoCutPineapple =
    isSeededProduct && isChocoCutPineappleProductRecord(product);
  const isChocoPineapple =
    isSeededProduct && isChocoPineappleProductRecord(product);
  const isPineapple = isSeededProduct && isPineappleProductRecord(product);
  const isJackfruit = isSeededProduct && isJackfruitProductRecord(product);
  const isPomeloPassion =
    isSeededProduct && isPomeloPassionProductRecord(product);
  const isPassion = isSeededProduct && isPassionProductRecord(product);
  const isPomelo = isSeededProduct && isPomeloProductRecord(product);
  const isSoursop = isSeededProduct && isSoursopProductRecord(product);
  const isWhiteDragon = isSeededProduct && isWhiteDragonProductRecord(product);
  const isRedDragon = isSeededProduct && isRedDragonProductRecord(product);
  const isCoconutChips = isSeededProduct && isCoconutChipsProductRecord(product);
  const isUnsweetenedBanana =
    isSeededProduct && isUnsweetenedBananaProductRecord(product);
  const isChocoBanana = isSeededProduct && isChocoBananaProductRecord(product);
  const isChocoCutMango =
    isSeededProduct && isChocoCutMangoProductRecord(product);
  const isChocoMango = isSeededProduct && isChocoMangoProductRecord(product);
  const isChocoCutOrange =
    isSeededProduct && isChocoCutOrangeProductRecord(product);
  const isChocoOrange = isSeededProduct && isChocoOrangeProductRecord(product);
  const isUnsweetenedMango =
    isSeededProduct && isUnsweetenedMangoProductRecord(product);
  const isMangoBar = isSeededProduct && isMangoBarProductRecord(product);
  const isPassionBar =
    isSeededProduct && isPassionFruitBarProductRecord(product);
  const isGuavaBar = isSeededProduct && isGuavaBarProductRecord(product);
  const isRedDragonBar =
    isSeededProduct && isRedDragonBarProductRecord(product);
  const isPapayaBar = isSeededProduct && isPapayaBarProductRecord(product);
  const isJackfruitBar =
    isSeededProduct && isJackfruitBarProductRecord(product);
  const isPineappleBar =
    isSeededProduct && isPineappleBarProductRecord(product);
  const isWhiteGuava = isSeededProduct && isWhiteGuavaProductRecord(product);
  const isMix = isSeededProduct && product.id === 'prod-mix-nhiet-doi';
  const categoryFallbackId = isSeededProduct
    ? getCategoryFallbackId(product)
    : undefined;
  const defaultGallery = isSeededProduct
    ? product.id === 'prod-xoai-nguyen-ban'
      ? SOFT_DRIED_MANGO_GALLERY
      : isUnsweetenedMango
        ? UNSWEETENED_MANGO_GALLERY
        : isPineappleBar
          ? [PINEAPPLE_BAR_IMAGE]
          : isJackfruitBar
            ? [JACKFRUIT_BAR_IMAGE]
          : isPapayaBar
            ? [PAPAYA_BAR_IMAGE]
          : isRedDragonBar
            ? [RED_DRAGON_BAR_IMAGE]
            : isGuavaBar
              ? [GUAVA_BAR_IMAGE]
            : isPassionBar
              ? [PASSION_BAR_IMAGE]
              : isMangoBar
                ? MANGO_BAR_GALLERY
          : isUnsweetenedBanana
          ? [UNSWEETENED_BANANA_IMAGE]
          : isPineapple
        ? SOFT_DRIED_PINEAPPLE_GALLERY
        : isPassion
          ? SOFT_DRIED_PASSION_GALLERY
          : isPomeloPassion
            ? [POMELO_PASSION_IMAGE]
          : isPomelo
            ? [SOFT_DRIED_POMELO_IMAGE]
            : isSoursop
              ? [SOFT_DRIED_SOURSOP_IMAGE]
              : isWhiteDragon
                ? [SOFT_DRIED_WHITE_DRAGON_IMAGE]
                : isRedDragon
                  ? SOFT_DRIED_RED_DRAGON_GALLERY
                  : isChocoCutPineapple
                    ? CHOCO_CUT_PINEAPPLE_GALLERY
                    : isChocoPineapple
                      ? CHOCO_PINEAPPLE_GALLERY
                    : isCoconutChips
                      ? SOFT_DRIED_COCONUT_CHIPS_GALLERY
                      : isChocoBanana
                        ? CHOCO_BANANA_GALLERY
                        : isChocoCutMango
                          ? CHOCO_CUT_MANGO_GALLERY
                          : isChocoMango
                            ? CHOCO_MANGO_GALLERY
                            : isChocoCutOrange
                              ? CHOCO_CUT_ORANGE_GALLERY
                              : isChocoOrange
                                ? CHOCO_ORANGE_GALLERY
                                : isWhiteGuava
                                  ? SOFT_DRIED_WHITE_GUAVA_GALLERY
                        : isMix
                          ? [SOFT_DRIED_MIX_IMAGE]
                          : product.id === 'prod-oi-say-deo'
                            ? [SOFT_DRIED_PINK_GUAVA_IMAGE]
                            : product.id === 'prod-cam-say-deo'
                              ? SOFT_DRIED_ORANGE_GALLERY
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
  const isLegacyPassionRecord =
    isPassion &&
    (!product.updatedAt ||
      Number.isNaN(Date.parse(product.updatedAt)) ||
      Date.parse(product.updatedAt) < Date.parse('2026-12-16T05:00:00.000Z') ||
      LEGACY_PASSION_IMAGES.has(product.imageUrl) ||
      product.name.trim().toLowerCase() === 'chanh dây sấy dẻo tự nhiên');
  const isLegacyPomeloRecord =
    isPomelo &&
    (!product.updatedAt ||
      Number.isNaN(Date.parse(product.updatedAt)) ||
      Date.parse(product.updatedAt) < Date.parse('2026-12-16T05:10:00.000Z') ||
      LEGACY_POMELO_IMAGES.has(product.imageUrl) ||
      product.name.trim().toLowerCase() === 'vỏ bưởi sấy dẻo hương tinh dầu');
  const isLegacyMixRecord =
    isMix &&
    (!product.updatedAt ||
      Number.isNaN(Date.parse(product.updatedAt)) ||
      Date.parse(product.updatedAt) < Date.parse('2026-12-16T05:20:00.000Z') ||
      LEGACY_MIX_IMAGES.has(product.imageUrl) ||
      product.name.trim().toLowerCase() === 'hỗn hợp trái cây nhiệt đới sấy dẻo');
  const isLegacySoursopRecord =
    isSoursop &&
    (!product.updatedAt ||
      Number.isNaN(Date.parse(product.updatedAt)) ||
      Date.parse(product.updatedAt) < Date.parse('2026-12-16T05:30:00.000Z') ||
      LEGACY_SOURSOP_IMAGES.has(product.imageUrl) ||
      product.flavor === 'Nguyên bản');
  const isLegacyRedDragonRecord =
    isRedDragon &&
    (!product.updatedAt ||
      Number.isNaN(Date.parse(product.updatedAt)) ||
      Date.parse(product.updatedAt) < Date.parse('2026-12-16T05:55:00.000Z') ||
      LEGACY_RED_DRAGON_IMAGES.has(product.imageUrl) ||
      product.flavor === 'Ít đường' ||
      product.name.trim().toLowerCase() === 'thanh long ruột đỏ sấy dẻo');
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
  const isLegacyMangoGallery =
    product.id === 'prod-xoai-nguyen-ban' &&
    (isLegacyMangoRecord ||
      Boolean(
        product.galleryImages?.some((u) =>
          LEGACY_MANGO_GALLERY_WATERMARKED.has(u),
        ),
      ));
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
  const isLegacyPassionImg =
    isPassion &&
    (isLegacyPassionRecord || LEGACY_PASSION_IMAGES.has(product.imageUrl));
  const isLegacyPassionGallery =
    isPassion &&
    (isLegacyPassionRecord ||
      Boolean(
        product.galleryImages?.length &&
          product.galleryImages.some((u) => LEGACY_PASSION_IMAGES.has(u)),
      ));
  const isLegacyPomeloImg =
    isPomelo &&
    (isLegacyPomeloRecord || LEGACY_POMELO_IMAGES.has(product.imageUrl));
  const isLegacyPomeloGallery =
    isPomelo &&
    (isLegacyPomeloRecord ||
      Boolean(
        product.galleryImages?.length &&
          product.galleryImages.some((u) => LEGACY_POMELO_IMAGES.has(u)),
      ));
  const isLegacyMixImg =
    isMix && (isLegacyMixRecord || LEGACY_MIX_IMAGES.has(product.imageUrl));
  const isLegacyMixGallery =
    isMix &&
    (isLegacyMixRecord ||
      Boolean(
        product.galleryImages?.length &&
          product.galleryImages.some((u) => LEGACY_MIX_IMAGES.has(u)),
      ));
  const isLegacySoursopImg =
    isSoursop &&
    (isLegacySoursopRecord || LEGACY_SOURSOP_IMAGES.has(product.imageUrl));
  const isLegacySoursopGallery =
    isSoursop &&
    (isLegacySoursopRecord ||
      Boolean(
        product.galleryImages?.length &&
          product.galleryImages.some((u) => LEGACY_SOURSOP_IMAGES.has(u)),
      ));
  const isLegacyRedDragonImg =
    isRedDragon &&
    (isLegacyRedDragonRecord || LEGACY_RED_DRAGON_IMAGES.has(product.imageUrl));
  const isLegacyRedDragonGallery =
    isRedDragon &&
    (isLegacyRedDragonRecord ||
      Boolean(
        product.galleryImages?.length &&
          product.galleryImages.some((u) => LEGACY_RED_DRAGON_IMAGES.has(u)),
      ));
  const isLegacyWhiteGuavaImg =
    isWhiteGuava && LEGACY_WHITE_GUAVA_IMAGES.has(product.imageUrl);
  const isLegacyWhiteGuavaGallery =
    isWhiteGuava &&
    Boolean(
      product.galleryImages?.length &&
        product.galleryImages.some((u) => LEGACY_WHITE_GUAVA_IMAGES.has(u)),
    );
  const isLegacyUnsweetenedMangoImg =
    isUnsweetenedMango && LEGACY_UNSWEETENED_MANGO_IMAGES.has(product.imageUrl);
  const isLegacyUnsweetenedMangoGallery =
    isUnsweetenedMango &&
    Boolean(
      product.galleryImages?.length &&
        product.galleryImages.some((u) =>
          LEGACY_UNSWEETENED_MANGO_IMAGES.has(u),
        ),
    );
  const isLegacyUnsweetenedBananaImg =
    isUnsweetenedBanana &&
    LEGACY_UNSWEETENED_BANANA_IMAGES.has(product.imageUrl);
  const isLegacyUnsweetenedBananaGallery =
    isUnsweetenedBanana &&
    Boolean(
      product.galleryImages?.length &&
        product.galleryImages.some((u) =>
          LEGACY_UNSWEETENED_BANANA_IMAGES.has(u),
        ),
    );
  const isLegacyMangoBarImg =
    isMangoBar && LEGACY_MANGO_BAR_IMAGES.has(product.imageUrl);
  const isLegacyMangoBarGallery =
    isMangoBar &&
    Boolean(
      product.galleryImages?.length &&
        product.galleryImages.some((u) => LEGACY_MANGO_BAR_IMAGES.has(u)),
    );
  const isLegacyPassionBarImg =
    isPassionBar && LEGACY_PASSION_BAR_IMAGES.has(product.imageUrl);
  const isLegacyPassionBarGallery =
    isPassionBar &&
    Boolean(
      product.galleryImages?.length &&
        product.galleryImages.some((u) => LEGACY_PASSION_BAR_IMAGES.has(u)),
    );
  const isLegacyRedDragonBarImg =
    isRedDragonBar && LEGACY_RED_DRAGON_BAR_IMAGES.has(product.imageUrl);
  const isLegacyRedDragonBarGallery =
    isRedDragonBar &&
    Boolean(
      product.galleryImages?.length &&
        product.galleryImages.some((u) => LEGACY_RED_DRAGON_BAR_IMAGES.has(u)),
    );
  const isLegacyPapayaBarImg =
    isPapayaBar && LEGACY_PAPAYA_BAR_IMAGES.has(product.imageUrl);
  const isLegacyPapayaBarGallery =
    isPapayaBar &&
    Boolean(
      product.galleryImages?.length &&
        product.galleryImages.some((u) => LEGACY_PAPAYA_BAR_IMAGES.has(u)),
    );
  const isLegacyPineappleBarImg =
    isPineappleBar && LEGACY_PINEAPPLE_BAR_IMAGES.has(product.imageUrl);
  const isLegacyPineappleBarGallery =
    isPineappleBar &&
    Boolean(
      product.galleryImages?.length &&
        product.galleryImages.some((u) => LEGACY_PINEAPPLE_BAR_IMAGES.has(u)),
    );

  const isLegacySoftDriedPapayaImg =
    product.id === 'prod-du-du-say-deo' &&
    LEGACY_SOFT_DRIED_PAPAYA_IMAGES.has(product.imageUrl);
  const isLegacySoftDriedPapayaGallery =
    product.id === 'prod-du-du-say-deo' &&
    Boolean(
      product.galleryImages?.length &&
        product.galleryImages.some((u) => LEGACY_SOFT_DRIED_PAPAYA_IMAGES.has(u)),
    );

  const hasCustomImage = Boolean(
    !seed ||
      (product.imageUrl &&
        product.imageUrl !== seed.imageUrl &&
        !isLegacyPineappleImg &&
        !isLegacyMangoImg &&
        !isLegacyUnsweetenedMangoImg &&
        !isLegacyUnsweetenedBananaImg &&
        !isLegacyMangoBarImg &&
        !isLegacyPassionBarImg &&
        !isLegacyRedDragonBarImg &&
        !isLegacyPapayaBarImg &&
        !isLegacyPineappleBarImg &&
        !isLegacyJackfruitImg &&
        !isLegacyPassionImg &&
        !isLegacyPomeloImg &&
        !isLegacyMixImg &&
        !isLegacySoursopImg &&
        !isLegacyRedDragonImg &&
        !isLegacyWhiteGuavaImg &&
        !isLegacySoftDriedPapayaImg &&
        product.imageUrl !== 'botanical:default'),
  );
  const isLegacySoftDriedOrangeGallery =
    product.id === 'prod-cam-say-deo' &&
    Boolean(
      product.galleryImages?.length === 1 &&
        product.galleryImages[0] === SOFT_DRIED_ORANGE_IMAGE,
    );
  const hasCustomGallery = Boolean(
    product.galleryImages &&
      product.galleryImages.length > 0 &&
      !isLegacySoftDriedOrangeGallery &&
      !isLegacySoftDriedPapayaGallery &&
      !isLegacyPineappleGallery &&
      !isLegacyMangoGallery &&
      !isLegacyUnsweetenedMangoGallery &&
      !isLegacyUnsweetenedBananaGallery &&
      !isLegacyMangoBarGallery &&
      !isLegacyPassionBarGallery &&
      !isLegacyRedDragonBarGallery &&
      !isLegacyPapayaBarGallery &&
      !isLegacyPineappleBarGallery &&
      !isLegacyJackfruitGallery &&
      !isLegacyPassionGallery &&
      !isLegacyPomeloGallery &&
      !isLegacyMixGallery &&
      !isLegacySoursopGallery &&
      !isLegacyRedDragonGallery &&
      !isLegacyWhiteGuavaGallery &&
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
    isLegacyPineappleRecord ||
    isLegacyMangoRecord ||
    isLegacyJackfruitRecord ||
    isLegacyPassionRecord ||
    isLegacyPomeloRecord ||
    isLegacyMixRecord ||
    isLegacySoursopRecord ||
    isLegacyRedDragonRecord;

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
      ? 'Le Trung Thien Ltd., Co.'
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
