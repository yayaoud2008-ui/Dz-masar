export type DropStatus = 'available' | 'limited' | 'sold_out' | 'coming_soon';
export type DropPattern = 'dunes' | 'snowflakes' | 'leaves' | 'waves' | 'peaks' | 'none';
export type SizeCode = 'S' | 'M' | 'L' | 'XL';
export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface BrandConfig {
  name: string;
  slogan: string;
  whatsappPhone: string;
  turnstileEnabled: boolean;
}

export interface StoryChapter {
  id: string;
  slug: string;
  orderIndex: number;
  chapterNum: string;
  title: string;
  subtitle: string;
  body: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  posterUrl?: string;
  location?: string;
}

export interface Drop {
  id: string;
  slug: string;
  name: string;
  fullTitle: string;
  tagline: string;
  story: string;
  coverUrl: string;
  coverType: 'image' | 'video';
  posterUrl?: string;
  status: DropStatus;
  launchDate: string | null;
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  textColor: string;
  svgPattern: DropPattern;
  location: string;
  sortOrder: number;
  lookbook: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  fabricDetails: string;
  fitNote: string;
  priceDzd: number;
  dropId: string;
  imageUrl: string;
  hoverImageUrl: string;
  isLimited: boolean;
  sortOrder: number;
  stock: Record<SizeCode, number>;
}

export interface Wilaya {
  code: number;
  nameAr: string;
  nameFr: string;
  shippingFeeDzd: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  wilayaCode: number;
  wilayaName: string;
  address: string;
  productId: string;
  productName: string;
  dropName: string;
  size: SizeCode;
  quantity: 1;
  unitPriceDzd: number;
  shippingFeeDzd: number;
  totalDzd: number;
  paymentMethod: 'COD';
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorName: string;
  action: string;
  entity: string;
  entityId?: string;
  summary: string;
  createdAt: string;
}

export interface AdminProfile {
  id: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
  totpEnabled: boolean;
}

export interface AdminDashboardData {
  stats: {
    totalOrders: number;
    newOrdersCount: number;
    totalRevenue: number;
    dropsCount: number;
    productsCount: number;
    lowStockCount: number;
  };
  storyChapters: StoryChapter[];
  drops: Drop[];
  products: Product[];
  orders: Order[];
  auditLogs: AuditLog[];
  totpEnabled: boolean;
}

export interface BootstrapPayload {
  brand: BrandConfig;
  storyChapters: StoryChapter[];
  drops: Drop[];
  products: Product[];
  wilayas: Wilaya[];
}

export interface DropThemeColors {
  primaryColor: string;
  secondaryColor: string;
  bgColor: string;
  textColor: string;
}

export const DROP_STATUS_LABELS: Record<DropStatus, string> = {
  available: 'متوفر الآن',
  limited: 'إصدار محدود',
  sold_out: 'نفدت الكمية',
  coming_soon: 'قريب الإطلاق',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'جديد',
  confirmed: 'مؤكد',
  shipped: 'قيد التوصيل',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};

export const PATTERN_LABELS: Record<DropPattern, string> = {
  dunes: 'كثبان الصحراء',
  snowflakes: 'بلورات الثلج',
  leaves: 'أوراق الغابة',
  waves: 'أمواج البحر',
  peaks: 'قمم الجبل',
  none: 'بدون نقش',
};

export const SIZES: readonly SizeCode[] = ['S', 'M', 'L', 'XL'] as const;

export function formatDzd(amount: number): string {
  return `${new Intl.NumberFormat('fr-DZ').format(amount)} د.ج`;
}
