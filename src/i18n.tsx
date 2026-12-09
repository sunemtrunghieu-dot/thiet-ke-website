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

const PRODUCT_EN_OVERRIDES: Record<string, ProductEnglishOverride> = {
  'prod-xoai-nguyen-ban': {
    name: 'Original Soft-Dried Mango',
    shortDescription:
      'Golden ripe mango slices with a naturally chewy texture and signature Mekong Delta aroma.',
    fullDescription:
      'Le Trung Thien Original Soft-Dried Mango is crafted from tree-ripened mangoes harvested at peak Brix sweetness in Dong Thap and Tien Giang. Our closed-loop low-temperature cold-drying technology preserves natural golden color and supple texture with zero synthetic dyes.',
    highlights: [
      'Thick, pleasantly chewy slices that never feel sticky',
      'Preserves authentic tropical aroma and balanced sweet-tart flavor',
      'No artificial preservatives, no synthetic coloring',
      'Ideal for specialty gifting, healthy snacking, and supermarket retail',
    ],
    packagingSpecs:
      'Kraft/foil zip pouch 100g, 250g, 500g · Bulk carton 5kg / 10kg (vacuum-sealed for OEM)',
    storageInfo:
      'Store in a cool, dry place away from direct sunlight. Best enjoyed chilled after opening. Shelf life: 9 months.',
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
    name: 'Natural Soft-Dried Jackfruit',
    shortDescription:
      'Thick amber-gold jackfruit bulbs, richly fragrant and naturally chewy with zero oil frying.',
    fullDescription:
      'Unlike crispy fried jackfruit chips, Le Trung Thien Soft-Dried Jackfruit preserves the tender chewiness and rich aroma of fresh tree-ripened jackfruit. Completely oil-free to minimize saturated fats while locking in natural nutrients.',
    highlights: [
      'Zero oil frying, no added refined sugar',
      'Plump, aromatic jackfruit segments with signature chewy bite',
      'Ideal for healthy snacking and international export',
    ],
    packagingSpecs: 'Zip pouch 200g, 500g · 5kg vacuum-sealed bulk pack',
    storageInfo:
      'Keep sealed at room temperature or refrigerate. Shelf life: 9 months.',
  },
  'prod-thom-say-deo': {
    name: 'Soft-Dried Pineapple Rings',
    shortDescription:
      'Bright golden pineapple rings with juicy chewiness and refreshing sweet-tart tropical balance.',
    fullDescription:
      'Selected from Queen and MD2 pineapple farms in the Mekong Delta, each ring is carefully cored, precision-sliced, and slow-dried at low temperature for 18 hours to stay tender and fiber-soft.',
    highlights: [
      'Uniform round rings great for snacking or fruit-tea infusion',
      'Gentle tropical fragrance and crisp sweet-tart harmony',
      'Naturally rich in vitamin C and bromelain',
    ],
    packagingSpecs: 'Zip pouch 200g, 500g · 5kg carton for F&B and tea chains',
    storageInfo:
      'Store in a cool, dry place out of direct sunlight. Shelf life: 9 months.',
  },
  'prod-chanh-day': {
    name: 'Natural Soft-Dried Passion Fruit',
    shortDescription:
      'Bold Central Highlands passion fruit aroma with bright tangy-sweet flavor and tender chew.',
    fullDescription:
      'Crafted from purple passion fruit grown in Lam Dong and Gia Lai highlands, this SKU preserves intense passion fruit fragrance alongside delicately softened peel for an unforgettable tangy-sweet finish.',
    highlights: [
      'Unmistakable highland passion fruit aroma upon opening',
      'Refreshing tangy-sweet balance that cleanses the palate',
      'Zero synthetic flavorings',
    ],
    packagingSpecs: 'Box / Zip pouch 200g, 500g · 5kg wholesale carton',
    storageInfo:
      'Store in a cool, dry area below 30°C. Shelf life: 8 months.',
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
  if (lang === 'vi') return product;
  const override = PRODUCT_EN_OVERRIDES[product.id];
  if (!override) {
    return {
      ...product,
      priceUnit: translatePriceUnit(product.priceUnit, 'en'),
    };
  }
  return {
    ...product,
    ...override,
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
