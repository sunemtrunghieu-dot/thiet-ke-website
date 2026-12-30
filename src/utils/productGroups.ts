import type {Language} from '../i18n';
import type {
  BuiltinProductLineId,
  CustomProductLine,
  FruitCategory,
  Product,
  ProductLineId,
} from '../types';

export type {BuiltinProductLineId, CustomProductLine, ProductLineId};

export interface ProductLineMeta {
  id: ProductLineId;
  order: number;
  titleVi: string;
  titleEn: string;
  shortLabelVi: string;
  shortLabelEn: string;
  descriptionVi: string;
  descriptionEn: string;
}

export const PRODUCT_LINE_ORDER: BuiltinProductLineId[] = [
  'low-sugar',
  'no-sugar',
  'chocolate',
  'crispy',
  'fruit-bar',
  'chili-salt',
  'other',
];

export const PRODUCT_LINE_META: Record<BuiltinProductLineId, ProductLineMeta> = {
  'low-sugar': {
    id: 'low-sugar',
    order: 1,
    titleVi: 'Trái cây sấy dẻo ít đường',
    titleEn: 'Low-Sugar Soft Dried Fruits',
    shortLabelVi: 'Ít đường',
    shortLabelEn: 'Low Sugar',
    descriptionVi:
      'Giữ trọn hương thơm tự nhiên, vị ngọt thanh dịu và độ dẻo mềm hài hòa từ nguồn trái cây nhiệt đới Việt Nam tuyển chọn.',
    descriptionEn:
      'Preserving natural tropical aroma, delicate balanced sweetness, and tender chewy texture from selected Vietnamese fruits.',
  },
  'no-sugar': {
    id: 'no-sugar',
    order: 2,
    titleVi: 'Trái cây sấy dẻo không đường',
    titleEn: 'No-Sugar-Added Soft Dried Fruits',
    shortLabelVi: 'Không đường',
    shortLabelEn: 'No Sugar',
    descriptionVi:
      '100% vị ngọt thuần khiết từ trái cây chín cây, không thêm đường tinh luyện — lý tưởng cho lối sống lành mạnh.',
    descriptionEn:
      '100% pure sweetness from ripe fruit with zero added refined sugar — crafted for mindful everyday snacking.',
  },
  chocolate: {
    id: 'chocolate',
    order: 3,
    titleVi: 'Trái cây nhúng sô-cô-la',
    titleEn: 'Chocolate-Dipped Dried Fruits',
    shortLabelVi: 'Sô-cô-la',
    shortLabelEn: 'Chocolate',
    descriptionVi:
      'Sự giao thoa tinh tế giữa trái cây nhiệt đới sấy dẻo nguyên miếng/dạng cắt và lớp sô-cô-la đen nguyên chất đậm đà.',
    descriptionEn:
      'A refined pairing of whole and bite-sized soft-dried tropical fruits hand-dipped in rich pure dark chocolate.',
  },
  crispy: {
    id: 'crispy',
    order: 4,
    titleVi: 'Sấy giòn không chiên dầu',
    titleEn: 'Oil-Free Crispy Baked',
    shortLabelVi: 'Sấy giòn',
    shortLabelEn: 'Crispy Baked',
    descriptionVi:
      'Quy trình sấy đặc biệt 100% không chiên dầu tạo độ giòn rụm thanh nhẹ, không ngấy và giàu dưỡng chất tự nhiên.',
    descriptionEn:
      'Specially baked through a 100% oil-free drying process for an airy, non-greasy crunch rich in natural nutrients.',
  },
  'fruit-bar': {
    id: 'fruit-bar',
    order: 5,
    titleVi: 'Thanh trái cây sấy dẻo (Fruit Bar)',
    titleEn: 'Natural Fruit Bars',
    shortLabelVi: 'Thanh bar',
    shortLabelEn: 'Fruit Bar',
    descriptionVi:
      'Trái cây nhiệt đới chín nghiền ép thành thanh dẻo mềm đóng gói riêng lẻ (15g/30g), tiện lợi mang theo và kiểm soát khẩu phần.',
    descriptionEn:
      'Real tropical fruits blended and gently pressed into individually wrapped single-serve bars (15g/30g) for effortless on-the-go snacking.',
  },
  'chili-salt': {
    id: 'chili-salt',
    order: 6,
    titleVi: 'Trái cây sấy muối ớt',
    titleEn: 'Chili & Salt Dried Fruits',
    shortLabelVi: 'Muối ớt',
    shortLabelEn: 'Chili & Salt',
    descriptionVi:
      'Hòa quyện vị chua ngọt tự nhiên của trái cây nhiệt đới cùng chút mặn cay kích thích vị giác từ muối ớt rang giã tay.',
    descriptionEn:
      'Tropical fruit sweetness elevated with a lively savory-spicy kick of toasted chili salt seasoning.',
  },
  other: {
    id: 'other',
    order: 7,
    titleVi: 'Dòng đặc biệt & hương vị khác',
    titleEn: 'Specialty & Other Lines',
    shortLabelVi: 'Dòng khác',
    shortLabelEn: 'Specialty',
    descriptionVi:
      'Các dòng trái cây sấy chế biến theo công thức đặc trưng và đơn hàng gia công OEM/ODM theo yêu cầu.',
    descriptionEn:
      'Specialty dried fruit formulations and tailored OEM/ODM creations crafted for partner markets.',
  },
};

export function normalizeProductText(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const VALID_BUILTIN_PRODUCT_LINES = new Set<string>(PRODUCT_LINE_ORDER);
const CUSTOM_PRODUCT_LINE_ID_RE = /^[a-z0-9][a-z0-9-]{0,47}$/;

let activeCustomProductLines: CustomProductLine[] = [];

export function isValidProductLineIdFormat(id: string): boolean {
  return CUSTOM_PRODUCT_LINE_ID_RE.test(id);
}

export function isBuiltinProductLineId(id: string): id is BuiltinProductLineId {
  return VALID_BUILTIN_PRODUCT_LINES.has(id);
}

export function slugifyProductLineId(name: string): string {
  const slug = normalizeProductText(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
  return slug || 'nhom-san-pham';
}

export function setActiveCustomProductLines(lines?: CustomProductLine[]): void {
  activeCustomProductLines = Array.isArray(lines) ? lines : [];
}

export function getCustomProductLines(
  override?: CustomProductLine[],
): CustomProductLine[] {
  return Array.isArray(override) ? override : activeCustomProductLines;
}

export function getAllProductLineOrder(
  customOrder?: ProductLineId[],
  customLinesOverride?: CustomProductLine[],
): ProductLineId[] {
  const customLines = getCustomProductLines(customLinesOverride);
  const customIds = customLines.map((c) => c.id);
  const validSet = new Set<string>([...PRODUCT_LINE_ORDER, ...customIds]);
  const base: ProductLineId[] = [];
  const seen = new Set<string>();

  const pushUnique = (id: string) => {
    if (validSet.has(id) && !seen.has(id)) {
      seen.add(id);
      base.push(id);
    }
  };

  if (Array.isArray(customOrder)) {
    for (const id of customOrder) pushUnique(id);
  }
  for (const id of PRODUCT_LINE_ORDER) pushUnique(id);
  for (const id of customIds) pushUnique(id);
  return base;
}

export function getProductLineMeta(
  id: ProductLineId,
  customLinesOverride?: CustomProductLine[],
): ProductLineMeta | null {
  if (isBuiltinProductLineId(id)) {
    return PRODUCT_LINE_META[id];
  }
  const customLines = getCustomProductLines(customLinesOverride);
  const idx = customLines.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const c = customLines[idx];
  return {
    id: c.id,
    order: PRODUCT_LINE_ORDER.length + idx + 1,
    titleVi: c.titleVi,
    titleEn: c.titleEn || c.titleVi,
    shortLabelVi: c.shortLabelVi || c.titleVi,
    shortLabelEn: c.shortLabelEn || c.shortLabelVi || c.titleEn || c.titleVi,
    descriptionVi: c.descriptionVi || '',
    descriptionEn: c.descriptionEn || c.descriptionVi || '',
  };
}

function formatFallbackLineLabel(id: string): string {
  return id
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function detectProductLineAuto(product: Product): ProductLineId {
  const haystack = normalizeProductText(
    `${product.id} ${product.slug} ${product.name} ${product.nameEn || ''}`,
  );

  if (
    haystack.includes('socola') ||
    haystack.includes('so-co-la') ||
    haystack.includes('chocolate')
  ) {
    return 'chocolate';
  }
  if (/\bbar\b/.test(haystack)) {
    return 'fruit-bar';
  }
  if (
    product.flavor === 'Muối ớt' ||
    haystack.includes('muoi ot') ||
    haystack.includes('muoi-ot') ||
    haystack.includes('chili')
  ) {
    return 'chili-salt';
  }
  if (
    product.id === 'prod-thanh-long' ||
    haystack.includes('khong duong') ||
    haystack.includes('khong-duong') ||
    haystack.includes('no sugar') ||
    haystack.includes('no-sugar')
  ) {
    return 'no-sugar';
  }
  if (
    haystack.includes('say gion') ||
    haystack.includes('say-gion') ||
    haystack.includes('khong chien') ||
    haystack.includes('crispy')
  ) {
    return 'crispy';
  }
  if (
    product.flavor === 'Ít đường' ||
    haystack.includes('it duong') ||
    haystack.includes('it-duong') ||
    product.id === 'prod-cam-say-deo' ||
    product.id === 'prod-vo-buoi-chanh-day' ||
    product.id === 'prod-du-du-say-deo' ||
    product.id === 'prod-mang-cau' ||
    product.id === 'prod-mix-nhiet-doi' ||
    haystack.includes('cam say deo') ||
    haystack.includes('soft dried orange') ||
    haystack.includes('orange slices') ||
    haystack.includes('du du say deo') ||
    haystack.includes('soft dried papaya') ||
    haystack.includes('vo buoi') ||
    haystack.includes('pomelo peel') ||
    haystack.includes('mang cau') ||
    haystack.includes('soursop') ||
    haystack.includes('trai cay say deo tong hop') ||
    haystack.includes('mixed fruit') ||
    /\bmix\b/.test(haystack)
  ) {
    return 'low-sugar';
  }
  return 'other';
}

export function getProductLines(
  product: Product,
  customLinesOverride?: CustomProductLine[],
): ProductLineId[] {
  if (Array.isArray(product.productLines) && product.productLines.length > 0) {
    const customIds = new Set(
      getCustomProductLines(customLinesOverride).map((c) => c.id),
    );
    const valid = Array.from(
      new Set(
        product.productLines.filter(
          (id): id is ProductLineId =>
            typeof id === 'string' &&
            (isBuiltinProductLineId(id) ||
              customIds.has(id) ||
              (customLinesOverride === undefined &&
                isValidProductLineIdFormat(id))),
        ),
      ),
    );
    if (valid.length > 0) return valid;
  }
  return [detectProductLineAuto(product)];
}

export function getProductFruitCategories(product: Product): FruitCategory[] {
  const result: FruitCategory[] = [product.fruitCategory];
  if (Array.isArray(product.fruitCategories)) {
    for (const cat of product.fruitCategories) {
      if (cat && !result.includes(cat)) {
        result.push(cat);
      }
    }
  }
  return result;
}

export function classifyProductLine(product: Product): ProductLineId {
  return getProductLines(product)[0];
}

export function getProductLineLabel(
  id: ProductLineId,
  lang: Language,
  short = false,
  customLinesOverride?: CustomProductLine[],
): string {
  const meta = getProductLineMeta(id, customLinesOverride);
  if (!meta) return formatFallbackLineLabel(id);
  if (short) {
    return lang === 'en' ? meta.shortLabelEn : meta.shortLabelVi;
  }
  return lang === 'en' ? meta.titleEn : meta.titleVi;
}

export interface ProductGroupBucket {
  meta: ProductLineMeta;
  items: Product[];
}

export function groupProductsByLine(
  products: Product[],
  customOrder?: ProductLineId[],
  customLinesOverride?: CustomProductLine[],
): ProductGroupBucket[] {
  const order = getAllProductLineOrder(customOrder, customLinesOverride);
  const map = new Map<ProductLineId, Product[]>();
  for (const id of order) {
    map.set(id, []);
  }
  for (const product of products) {
    const lineIds = getProductLines(product, customLinesOverride);
    for (const lineId of lineIds) {
      if (!map.has(lineId)) {
        // Skip unknown orphaned custom IDs gracefully
        continue;
      }
      map.get(lineId)?.push(product);
    }
  }
  return order
    .map((id) => {
      const meta = getProductLineMeta(id, customLinesOverride);
      if (!meta) return null;
      return {
        meta,
        items: map.get(id) ?? [],
      };
    })
    .filter((bucket): bucket is ProductGroupBucket =>
      Boolean(bucket && bucket.items.length > 0),
    );
}
