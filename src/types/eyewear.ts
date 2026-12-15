export type EyewearCategory = string;

export type PageView =
  | 'home'
  | 'shop'
  | 'categories'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'about'
  | 'contact'
  | 'admin'
  | 'admin-login';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'Payment QR Scanner' | 'Google Pay / UPI' | 'Cash on Delivery';

export interface FrameColor {
  name: string;
  hex: string;
  imageFilter?: string;
}

export interface FrameSpecs {
  lensWidth: number;
  bridgeWidth: number;
  templeLength: number;
  frameWidth: number;
  lensHeight: number;
  material: string;
  shape: 'Square' | 'Round' | 'Cat-Eye' | 'Browline' | 'Aviator' | 'Geometric' | 'Rimless' | 'Panto';
  weightGrams: number;
  hingeType: string;
  bridgeStyle: string;
  fit: 'Narrow' | 'Medium' | 'Wide';
}

export interface ProductImage {
  src: string;
  alt: string;
  label: string;
  filter?: string;
  flipX?: boolean;
  isBlueprint?: boolean;
}

export interface Product {
  id: string;
  sku: string;
  brand: 'SAND PETER' | string;
  name: string;
  tagline: string;
  shortDescription?: string;
  price: number;
  regularPrice?: number;
  discountPrice?: number;
  compareAtPrice?: number;
  primaryCategory: EyewearCategory;
  categories: EyewearCategory[];
  stock?: number;
  featured?: boolean;
  status?: 'Active' | 'Inactive';
  availability: 'In Stock' | 'Limited Run' | 'Out of Stock';
  description: string;
  colors: FrameColor[];
  specs: FrameSpecs;
  images: ProductImage[];
  rating: number;
  reviewCount: number;
  createdAt?: string;
}

export interface BannerItem {
  id: number;
  title: string;
  description: string;
  kicker: string;
  buttonText: string;
  buttonLink: string;
  imageUrl: string;
  imageAlt: string;
  layout: 'overlay' | 'split';
  sortOrder: number;
  isActive: boolean;
}

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  subtitle: string;
  frameCountLabel: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface StoreSettings {
  storeName: string;
  scannerEnabled: boolean;
  scannerQrImage: string;
  upiEnabled: boolean;
  codEnabled: boolean;
  upiId: string;
  upiMerchantName: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  phone: string;
  email: string;
  address: string;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
}

export interface CartItem {
  productId: string;
  selectedColor: FrameColor;
  quantity: number;
}

export interface OrderRecord {
  id?: number;
  orderId: string;
  customerId?: number | null;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  items: Array<{
    productId: string;
    name: string;
    sku: string;
    colorName: string;
    unitPrice: number;
    quantity: number;
    imageSrc: string;
  }>;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: PaymentMethod;
  upiLink: string;
  paymentScreenshot?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface CustomerRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
  orders: OrderRecord[];
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}
