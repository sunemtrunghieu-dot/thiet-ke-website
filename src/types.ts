export type FruitCategory =
  | 'Xoài'
  | 'Thanh long'
  | 'Mít'
  | 'Chanh dây'
  | 'Vỏ bưởi'
  | 'Mãng cầu'
  | 'Thơm (Dứa)'
  | 'Ổi'
  | 'Cam'
  | 'Đu đủ'
  | 'Khác';

export type FlavorProfile =
  | 'Nguyên bản'
  | 'Ít đường'
  | 'Muối ớt'
  | 'Mật ong & Thảo mộc';

export type BuiltinProductLineId =
  | 'low-sugar'
  | 'no-sugar'
  | 'chocolate'
  | 'crispy'
  | 'fruit-bar'
  | 'chili-salt'
  | 'other';

export type ProductLineId = BuiltinProductLineId | (string & {});

export interface CustomProductLine {
  id: string;
  titleVi: string;
  titleEn: string;
  shortLabelVi: string;
  shortLabelEn: string;
  descriptionVi: string;
  descriptionEn: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  nameEn?: string;
  fruitCategory: FruitCategory;
  fruitCategories?: FruitCategory[];
  productLines?: ProductLineId[];
  flavor: FlavorProfile;
  shortDescription: string;
  shortDescriptionEn?: string;
  fullDescription: string;
  fullDescriptionEn?: string;
  ingredients: string;
  ingredientsEn?: string;
  highlights: string[];
  highlightsEn?: string[];
  packagingSpecs: string;
  packagingSpecsEn?: string;
  storageInfo: string;
  storageInfoEn?: string;
  instructions?: string;
  instructionsEn?: string;
  origin: string;
  originEn?: string;
  priceVnd: number | null;
  originalPriceVnd?: number | null;
  priceUnit: string;
  priceUnitEn?: string;
  imageUrl: string;
  imageAlt?: string;
  galleryImages?: string[];
  publishedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  sku?: string;
  stockQuantity?: number | null;
  isVisible?: boolean;
  isFeatured: boolean;
  updatedAt: string;
}

export type NewsCategoryId = 'events' | 'science' | 'market';

export interface NewsArticle {
  id: string;
  slug?: string;
  category: NewsCategoryId;
  categories?: NewsCategoryId[];
  date: string;
  publishedAt?: string;
  readTimeMinutes: number;
  imageUrl: string;
  viAlt: string;
  enAlt: string;
  viTitle: string;
  enTitle: string;
  viExcerpt: string;
  enExcerpt: string;
  viBody: string[];
  enBody: string[];
  isPublished: boolean;
  showOnHome?: boolean;
  showSidebar?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export type InquiryType =
  | 'Báo giá sỉ / Đại lý'
  | 'Tư vấn sản phẩm'
  | 'Hợp tác nguồn cung'
  | 'Gia công OEM / Xuất khẩu';

export type InquiryStatus =
  | 'Mới tiếp nhận'
  | 'Đang tư vấn'
  | 'Đã phản hồi';

export interface ContactInquiry {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  interestedProduct: string;
  inquiryType: InquiryType;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface CompanyInfo {
  companyName: string;
  slogan: string;
  address: string;
  phone: string;
  email: string;
  zalo: string;
  facebook: string;
  businessHours: string;
}

export interface SiteFactoryPhoto {
  imageUrl: string;
  captionVi: string;
  captionEn: string;
}

export type HomeSectionId =
  | 'hero'
  | 'story'
  | 'certifications'
  | 'global-presence'
  | 'products'
  | 'news'
  | 'b2b';

export type SiteProductLineId = ProductLineId;

export interface SiteContent {
  heroImageUrl: string;
  heroTitleVi: string;
  heroTitleEn: string;
  heroSubtitleVi: string;
  heroSubtitleEn: string;
  heroPrimaryCtaVi?: string;
  heroPrimaryCtaEn?: string;
  heroSecondaryCtaVi?: string;
  heroSecondaryCtaEn?: string;
  homeSectionOrder?: HomeSectionId[];
  homeSectionVisibility?: Partial<Record<HomeSectionId, boolean>>;
  productLineOrder?: SiteProductLineId[];
  customProductLines?: CustomProductLine[];
  featuredProductIds?: string[];
  featuredNewsIds?: string[];
  textOverrides?: Record<string, string>;
  textOverrideLabels?: Record<string, string>;
  storyTitleVi: string;
  storyTitleEn: string;
  storyBodyVi: string;
  storyBodyEn: string;
  factoryPhotos: SiteFactoryPhoto[];
  updatedBy?: string;
  updatedAt?: string;
}

export type UserRole = 'admin' | 'staff';

export type PortalModule = 'products' | 'news' | 'inquiries';

export interface PublicUser {
  uid: string;
  username?: string;
  email: string;
  displayName: string;
  role: UserRole;
  allowedTabs?: PortalModule[];
  createdAt: string;
}

export interface AuthorizedEmailEntry {
  emailKey: string;
  email: string;
  displayName: string;
  role: UserRole;
  allowedTabs?: PortalModule[];
  createdAt: string;
}

export interface PrimaryAdminConfig {
  email: string;
  displayName: string;
  revokeOriginalBootstrap: boolean;
  updatedBy: string;
  updatedAt: string;
}


