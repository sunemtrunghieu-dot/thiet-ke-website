import type {Language} from '../i18n';
import type {FruitCategory, Product, ProductLineId} from '../types';

export type {ProductLineId};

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

export const PRODUCT_LINE_ORDER: ProductLineId[] = [
  'low-sugar',
  'no-sugar',
  'chocolate',
  'crispy',
  'fruit-bar',
  'chili-salt',
  'other',
];

export const PRODUCT_LINE_META: Record<ProductLineId, ProductLineMeta> = {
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

const VALID_PRODUCT_LINES = new Set<string>(PRODUCT_LINE_ORDER);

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

export function getProductLines(product: Product): ProductLineId[] {
  if (Array.isArray(product.productLines) && product.productLines.length > 0) {
    const valid = Array.from(
      new Set(
        product.productLines.filter((id): id is ProductLineId =>
          VALID_PRODUCT_LINES.has(id),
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
): string {
  const meta = PRODUCT_LINE_META[id];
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
): ProductGroupBucket[] {
  const order: ProductLineId[] =
    customOrder && customOrder.length > 0
      ? Array.from(new Set([...customOrder, ...PRODUCT_LINE_ORDER]))
      : PRODUCT_LINE_ORDER;
  const map = new Map<ProductLineId, Product[]>();
  for (const id of order) {
    map.set(id, []);
  }
  for (const product of products) {
    const lineIds = getProductLines(product);
    for (const lineId of lineIds) {
      map.get(lineId)?.push(product);
    }
  }
  return order
    .map((id) => ({
      meta: PRODUCT_LINE_META[id],
      items: map.get(id) ?? [],
    }))
    .filter((bucket) => bucket.items.length > 0);
}
