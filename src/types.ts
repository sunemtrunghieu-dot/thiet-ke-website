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

export type ProductLineId =
  | 'low-sugar'
  | 'no-sugar'
  | 'chocolate'
  | 'crispy'
  | 'fruit-bar'
  | 'chili-salt'
  | 'other';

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
  origin: string;
  originEn?: string;
  priceVnd: number | null;
  priceUnit: string;
  priceUnitEn?: string;
  imageUrl: string;
  galleryImages?: string[];
  sku?: string;
  stockQuantity?: number | null;
  isVisible?: boolean;
  isFeatured: boolean;
  updatedAt: string;
}

export type NewsCategoryId = 'events' | 'science' | 'market';

export interface NewsArticle {
  id: string;
  category: NewsCategoryId;
  date: string;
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
  updatedBy?: string;
  updatedAt?: string;
}

export type SupplierType =
  | 'Nhà vườn'
  | 'Hợp tác xã'
  | 'Thương lái'
  | 'Trang trại VietGAP';

export type SupplierFruitType =
  | 'Xoài'
  | 'Thanh long'
  | 'Mít'
  | 'Thơm (Dứa)'
  | 'Bưởi'
  | 'Mãng cầu'
  | 'Chanh dây'
  | 'Khác';

export interface Supplier {
  id: string;
  supplierName: string;
  supplierType: SupplierType;
  contactName: string;
  phone: string;
  address: string;
  province: string;
  growingRegion: string;
  fruitType: SupplierFruitType;
  supplyVolume: string;
  expectedPriceVnd: number;
  harvestSeason: string;
  qualityGrade: string;
  imageUrl: string;
  notes: string;
  createdBy: string;
  updatedAt: string;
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
  storyTitleVi: string;
  storyTitleEn: string;
  storyBodyVi: string;
  storyBodyEn: string;
  factoryPhotos: SiteFactoryPhoto[];
  updatedBy?: string;
  updatedAt?: string;
}

export type UserRole = 'admin' | 'staff';

export type PortalModule =
  | 'products'
  | 'news'
  | 'suppliers'
  | 'procurement'
  | 'costing'
  | 'sales'
  | 'inquiries';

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

export interface CostAdditiveItem {
  id: string;
  name: string;
  costPerKgOutputVnd: number;
}

export interface CostExtraItem {
  id: string;
  name: string;
  costPerUnitVnd: number;
}

export interface ProductCostSheet {
  id: string;
  title: string;
  linkedProductId: string | null;
  unitLabel: string;
  packageWeightGrams: number;
  freshFruitName: string;
  freshFruitPricePerKg: number;
  conversionRateKg: number;
  additives: CostAdditiveItem[];
  packagingCostPerUnitVnd: number;
  laborCostPerKgOutputVnd: number;
  energyAndOverheadPerKgOutputVnd: number;
  otherCosts: CostExtraItem[];
  taxVatPercent: number;
  taxCorporatePercent: number;
  taxOtherPercent: number;
  targetMarginPercent: number;
  manualSellingPriceVnd: number | null;
  notes: string;
  updatedBy: string;
  createdByUid?: string;
  updatedAt: string;
}

export type SalesQuoteStatus = 'Nháp' | 'Đã gửi khách' | 'Chốt đơn' | 'Hủy';

export interface SalesQuoteItem {
  costSheetId: string;
  productTitle: string;
  unitLabel: string;
  quantity: number;
  costPerUnitVnd: number;
  breakevenPriceVnd: number;
  quotedPriceVnd: number;
  netProfitPerUnitVnd: number;
  netMarginPercent: number;
}

export interface SalesQuote {
  id: string;
  quoteCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  status: SalesQuoteStatus;
  items: SalesQuoteItem[];
  totalRevenueVnd: number;
  totalCostVnd: number;
  totalNetProfitVnd: number;
  overallMarginPercent: number;
  notes: string;
  createdBy: string;
  createdByUid?: string;
  updatedAt: string;
}

export type ProcurementStatus = 'Đang thu mua' | 'Theo mùa' | 'Tạm ngưng';

export interface ProcurementFruit {
  id: string;
  fruitGroup: string;
  varietyName: string;
  purchasePriceVnd: number;
  unit: string;
  qualityGrade: string;
  region: string;
  status: ProcurementStatus;
  notes: string;
  updatedBy: string;
  createdByUid?: string;
  updatedAt: string;
}


