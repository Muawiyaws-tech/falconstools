export type BrandId = 'FALCONS' | 'OKHR';

export type PageId =
  | 'home'
  | 'products'
  | 'offers'
  | 'tracking'
  | 'about'
  | 'branches'
  | 'contact'
  | 'admin';

export type CategoryId =
  | 'welding-inverters'
  | 'cordless-power'
  | 'angle-grinders'
  | 'drills-hammers'
  | 'impact-wrenches'
  | 'compressors-pumps'
  | 'hand-tools-kits'
  | 'hand-wrenches'
  | 'hand-pliers'
  | 'hand-service'
  | 'accessories'
  | 'screws-fasteners';

export type OrderMode = 'retail' | 'wholesale';

export type Language = 'ar' | 'en';

export type BranchId = string;

export interface TechnicalSpecs {
  voltage: string;
  powerOrTorque: string;
  rpm: string;
  weight: string;
  warrantyAr: string;
  warrantyEn: string;
  originAr?: string;
  originEn?: string;
}

export interface Product {
  id: string;
  modelCode: string;
  brand: BrandId;
  categoryId: CategoryId;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  retailPrice: number;
  originalPrice?: number;
  wholesaleMinQty: number;
  inStock: boolean;
  isOffer?: boolean;
  offerBadgeAr?: string;
  offerBadgeEn?: string;
  quickSpecs: string[];
  technicalSpecs?: TechnicalSpecs;
  specs?: { labelAr: string; labelEn: string; value: string }[];
  boxContentsAr?: string[];
  boxContentsEn?: string[];
  warrantyMonths?: number;
  illustrationType:
    | 'grinder-cordless'
    | 'angle-grinder'
    | 'impact-wrench'
    | 'rotary-hammer'
    | 'cordless-drill'
    | 'tool-kit'
    | 'grinder-heavy'
    | 'impact-driver'
    | 'fasteners-box'
    | 'fasteners';
  customImageUrl?: string;
  galleryImages?: string[];
  driveFileId?: string;
  driveFolderId?: string;
  driveFolderName?: string;
  featured?: boolean;
}

export interface CategoryInfo {
  id: CategoryId;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
}

export interface BranchInfo {
  id: BranchId;
  cityAr: string;
  cityEn: string;
  addressAr: string;
  addressEn: string;
  hoursAr: string;
  hoursEn: string;
  phone: string;
  whatsapp: string;
  badgeAr: string;
  badgeEn: string;
  managerAr?: string;
  managerEn?: string;
}

export interface BrandConfig {
  id: BrandId;
  name: string;
  taglineAr: string;
  taglineEn: string;
  descriptionAr: string;
  descriptionEn: string;
  seriesListAr: string[];
  seriesListEn: string[];
  warrantyHighlightAr: string;
  warrantyHighlightEn: string;
  countrySpecAr: string;
  countrySpecEn: string;
}

export interface BundleOffer {
  id: string;
  code: string;
  brand: BrandId | 'DUAL';
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  includedModels: string[];
  bundlePrice: number;
  regularPrice: number;
  badgeAr: string;
  badgeEn: string;
}

export interface CatalogDocument {
  id: string;
  brand: BrandId | 'ALL';
  edition: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  fileUrl: string;
  coverImageUrl?: string;
  pagesCount?: string;
  active: boolean;
}

export interface PromoBannerSlide {
  id: string;
  badgeAr: string;
  badgeEn: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  ctaTextAr: string;
  ctaTextEn: string;
  targetPage: PageId;
  highlightCode?: string;
  /** Optional background photo for the banner card (shown softly behind the text). */
  imageUrl?: string;
  active: boolean;
}

export interface MarketingPost {
  id: string;
  tagAr: string;
  tagEn: string;
  titleAr: string;
  titleEn: string;
  contentAr: string;
  contentEn: string;
  imageUrl?: string;
  brand: BrandId | 'DUAL';
  date: string;
  ctaLabelAr: string;
  ctaLabelEn: string;
  linkedModelCode?: string;
}

export interface SiteConfig {
  heroKickerAr?: string;
  heroKickerEn?: string;
  heroTitleAr: string;
  heroTitleEn: string;
  heroSubtitleAr: string;
  heroSubtitleEn: string;
  aboutTitleAr: string;
  aboutTitleEn: string;
  aboutStoryAr: string;
  aboutStoryEn: string;
  visionAr: string;
  visionEn: string;
  workingHoursAr: string;
  workingHoursEn: string;
  officialEmail: string;
  primaryWhatsapp?: string;
  topBannerEnabled?: boolean;
  topBannerAr?: string;
  topBannerEn?: string;
  adminPin: string;
  requireAdminPin: boolean;
}

export interface ContactInquiry {
  id: string;
  fullName: string;
  companyName: string;
  phone: string;
  branchId: string;
  inquiryType: 'wholesale' | 'retail' | 'partnership' | 'support';
  message: string;
  createdAt: string;
  status: 'new' | 'reviewed';
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type TrackingStageIndex = 1 | 2 | 3 | 4 | 5;

export interface TrackedOrderItem {
  modelCode: string;
  brand: BrandId;
  nameAr: string;
  nameEn: string;
  quantity: number;
  unitPrice: number;
  warrantyCode: string;
}

export interface TrackedOrder {
  id: string;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  branchId: string;
  branchNameAr: string;
  branchNameEn: string;
  destinationAr: string;
  destinationEn: string;
  orderMode: OrderMode;
  createdAt: string;
  estimatedDeliveryAr: string;
  estimatedDeliveryEn: string;
  currentStage: TrackingStageIndex;
  notesAr: string;
  notesEn: string;
  totalAmount: number;
  items: TrackedOrderItem[];
}

