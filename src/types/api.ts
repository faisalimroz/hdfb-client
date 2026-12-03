export type AdminRole = 'superadmin';
export type ProjectType = 'previous' | 'upcoming';
export type StoryType = 'blog' | 'milestone' | 'media_news' | 'award';
export type HeroMediaType = 'image' | 'video';
export type PaymentMethod = 'bkash' | 'nagad' | 'bangla_qr' | 'sslcommerz';
export type DonationStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: PaginationInfo;
  errors?: Array<{ field: string; message: string }>;
}

export interface AdminUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: AdminRole;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name_en: string;
  name_bn: string;
  slug: string;
  description_en: string;
  description_bn: string;
  showInNavbar: boolean;
  showInDonation: boolean;
  isActive: boolean;
}

export interface ExpenseCategory {
  label_en: string;
  label_bn: string;
}

export interface ProjectInitiative {
  _id: string;
  title_en: string;
  title_bn: string;
  slug: string;
  summary_en: string;
  summary_bn: string;
  content_en: string;
  content_bn: string;
  category: Pick<Category, '_id' | 'name_en' | 'name_bn' | 'slug'> | string;
  type: ProjectType;
  showInOurInitiative: boolean;
  coverImage: string;
  expenseCategories: ExpenseCategory[];
  isPublished: boolean;
  createdAt: string;
}

export interface Story {
  _id: string;
  title_en: string;
  title_bn: string;
  slug: string;
  summary_en: string;
  summary_bn: string;
  content_en: string;
  content_bn: string;
  storyType: StoryType;
  coverImage: string;
  publishedAt: string | null;
  isPublished: boolean;
}

export interface HeroSlide {
  _id: string;
  title_en: string;
  title_bn: string;
  subtitle_en: string;
  subtitle_bn: string;
  mediaType: HeroMediaType;
  mediaUrl: string;
  order: number;
  isActive: boolean;
}

export interface ImpactStat {
  _id: string;
  label_en: string;
  label_bn: string;
  value: string;
  icon: string;
  order: number;
}

export interface Partner {
  _id: string;
  logoUrl: string;
  order: number;
  isActive: boolean;
}

export interface MoU {
  _id: string;
  title_en: string;
  title_bn: string;
  partnerName_en: string;
  partnerName_bn: string;
  description_en: string;
  description_bn: string;
  imageUrl: string;
  signedDate: string;
}

export interface GalleryPhoto {
  _id: string;
  caption_en: string;
  caption_bn: string;
  imageUrl: string;
  categoryTag: string;
  categoryTag_bn?: string;
  createdAt: string;
}

export interface Career {
  _id: string;
  title_en: string;
  title_bn: string;
  slug: string;
  summary_en: string;
  summary_bn: string;
  description_en: string;
  description_bn: string;
  location_en: string;
  location_bn: string;
  experience_en: string;
  experience_bn: string;
  salary_en: string;
  salary_bn: string;
  deadline: string;
  responsibilities_en: string[];
  responsibilities_bn: string[];
  notes_en: string[];
  notes_bn: string[];
  isActive: boolean;
}

export interface JobApplication {
  _id: string;
  careerId: Pick<Career, '_id' | 'title_en' | 'title_bn' | 'slug'> | string;
  name: string;
  email: string;
  mobile: string;
  dob: string;
  nid: string;
  currentAddress: string;
  permanentAddress: string;
  institutionType: string;
  institutionName: string;
  department: string;
  bachelorCgpa?: string;
  mastersCgpa?: string;
  facebookUrl?: string;
  cvUrl: string;
  appliedAt: string;
}

export interface VolunteerApplication {
  _id: string;
  name: string;
  fatherName: string;
  mobile: string;
  email: string;
  address: string;
  skillsOrInterest: string;
  appliedAt: string;
}

export interface SocialLink {
  platform: string;
  url: string;
  icon: string;
}

export interface SitePopup {
  isActive: boolean;
  title_en: string;
  title_bn: string;
  description_en: string;
  description_bn: string;
  imageUrl: string;
  ctaText_en: string;
  ctaText_bn: string;
  ctaLink: string;
}

export interface SiteFooter {
  about_en: string;
  about_bn: string;
  address_en: string;
  address_bn: string;
  email: string;
  phone: string;
  copyright_en: string;
  copyright_bn: string;
  socialLinks: SocialLink[];
}

export interface SiteLegalPages {
  privacyPolicy_en: string;
  privacyPolicy_bn: string;
  termsConditions_en: string;
  termsConditions_bn: string;
}

export interface SiteSettings {
  youtubeVideoUrl: string;
  popup: SitePopup | null;
  footer: SiteFooter | null;
  legalPages?: SiteLegalPages;
}

export interface HomePageData {
  heroSlides: HeroSlide[];
  impactStats: ImpactStat[];
  navbarCategories: Category[];
  donationCategories: Category[];
  ourInitiatives: ProjectInitiative[];
  latestStories: Story[];
  partners: Partner[];
  youtubeVideoUrl: string;
  popup: SitePopup | null;
  footer: SiteFooter | null;
}

export interface DonationRecord {
  _id?: string;
  transactionId: string;
  gatewayTransactionId?: string;
  donorName: string;
  mobile?: string;
  isAnonymous: boolean;
  category: Pick<Category, '_id' | 'name_en' | 'name_bn' | 'slug'> | string;
  projectId?: Pick<ProjectInitiative, '_id' | 'title_en' | 'title_bn' | 'slug'> | string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: DonationStatus;
  paidAt?: string | null;
  createdAt: string;
}

export interface DashboardStats {
  donations: {
    totalAmountBdt: number;
    totalCompletedCount: number;
    categoryWiseTotals: Array<{
      categoryId: string;
      name_en: string;
      name_bn: string;
      slug: string;
      totalAmount: number;
      donationCount: number;
    }>;
  };
  counts: {
    projects: { total: number; published: number };
    stories: number;
    activeCareers: number;
    jobApplications: number;
    volunteerApplications: number;
  };
}
