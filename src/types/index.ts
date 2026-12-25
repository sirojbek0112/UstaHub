export type Language = 'uz' | 'ru' | 'en';
export type ThemeMode = 'dark' | 'light';
export type UserRole = 'customer' | 'specialist' | 'company' | 'admin';

export type BookingStatus =
  | 'new'
  | 'reviewing'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type RoutePath =
  | '/'
  | '/services'
  | '/categories'
  | '/specialists'
  | '/specialist'
  | '/how-it-works'
  | '/map'
  | '/pricing'
  | '/contact'
  | '/ai-assistant'
  | '/login'
  | '/register'
  | '/customer'
  | '/specialist-panel'
  | '/admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  role: UserRole;
  city?: string;
  address?: string;
  bio?: string;
  profession?: string;
  isBlocked?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CategoryGroup {
  id: string;
  titleUz: string;
  titleRu: string;
  titleEn: string;
  descriptionUz: string;
  image?: string;
  accentFrom: string;
  accentTo: string;
}

export interface CategoryItem {
  slug: string;
  groupId: string;
  titleUz: string;
  titleRu: string;
  titleEn: string;
  descriptionUz: string;
  servicesCount: number;
  specialistsCount: number;
  image?: string;
  subServices: string[];
  iconName: string;
}

export interface PortfolioWork {
  id: string;
  title: string;
  category: string;
  location: string;
  year: string;
  beforeSummary: string;
  afterSummary: string;
  costLabel: string;
  image?: string;
  palette: [string, string];
}

export interface Specialist {
  id: string;
  uid: string;
  name: string;
  profession: string;
  categorySlug: string;
  groupId: string;
  city: string;
  district: string;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  completedJobs: number;
  startingPrice: number;
  priceUnit: 'so‘m' | 'so‘m/soat';
  verified: boolean;
  availableToday: boolean;
  isCompany: boolean;
  avatar?: string;
  initials: string;
  avatarTone: string;
  bio: string;
  skills: string[];
  schedule: string;
  responseTime: string;
  lat: number;
  lng: number;
  mapX: number; // % coordinate for vector Uzbekistan map
  mapY: number;
  portfolio: PortfolioWork[];
  isDemo?: boolean;
}

export interface ServiceListing {
  id: string;
  ownerUid: string;
  specialistId: string;
  specialistName: string;
  title: string;
  categorySlug: string;
  description: string;
  price: number;
  priceType: 'fixed' | 'hourly' | 'negotiable';
  city: string;
  terms?: string;
  status: 'active' | 'hidden' | 'pending';
  image?: string;
  rating?: number;
  completedCount?: number;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingRecord {
  id: string;
  orderCode: string;
  customerUid: string;
  customerName: string;
  specialistId: string;
  specialistUid: string;
  specialistName: string;
  serviceId?: string;
  serviceTitle: string;
  categorySlug: string;
  description: string;
  address: string;
  city: string;
  scheduledDate: string;
  scheduledTime: string;
  proposedPrice: number;
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
  isLocalOnly?: boolean;
}

export interface ConversationRecord {
  id: string;
  customerUid: string;
  customerName: string;
  specialistUid: string;
  specialistId: string;
  specialistName: string;
  bookingCode?: string;
  lastMessage: string;
  lastSenderUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MessageRecord {
  id: string;
  senderUid: string;
  senderName: string;
  text: string;
  read: boolean;
  createdAt?: unknown;
}

export interface ReviewRecord {
  id: string;
  bookingId: string;
  customerUid: string;
  customerName: string;
  specialistId: string;
  rating: number;
  comment: string;
  specialistReply?: string;
  dateLabel?: string;
  createdAt?: unknown;
  isDemo?: boolean;
}

export interface NotificationRecord {
  id: string;
  recipientUid: string;
  title: string;
  body: string;
  read: boolean;
  type: 'booking' | 'message' | 'review' | 'system';
  createdAt?: unknown;
}

export interface ComplaintRecord {
  id: string;
  reporterUid: string;
  reporterName: string;
  subject: string;
  details: string;
  targetId?: string;
  status: 'open' | 'reviewing' | 'resolved';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FavoriteRecord {
  id: string;
  userUid: string;
  specialistId: string;
  specialistName: string;
  profession: string;
  createdAt?: unknown;
}

export interface PricingPlan {
  id: string;
  name: string;
  audience: string;
  monthlyPrice: number;
  yearlyPrice: number;
  commissionRate: string;
  featured?: boolean;
  features: string[];
  ctaLabel: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}
