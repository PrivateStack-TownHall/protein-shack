/**
 * Protein Shack — Enterprise E-Commerce Type Definitions
 * Reusable boilerplate contract for Standard Ready-Made E-Commerce
 */

export type Role = 'GUEST' | 'MEMBER' | 'ADMIN';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAYMENT_VERIFIED'
  | 'PROCESSING'
  | 'PACKING'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentStatus = 'UNPAID' | 'PAID' | 'EXPIRED' | 'FAILED';

export type PaymentGateway = 'MIDTRANS' | 'XENDIT' | 'MANUAL_TRANSFER';

export interface IUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string | null;
  addresses?: IAddress[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface IAddress {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  streetAddress: string;
  district?: string | null;
  city: string;
  province?: string | null;
  postalCode: string;
  isDefault: boolean;
  createdAt: Date | string;
}

export interface IProduct {
  id: string;
  name: string;
  slug: string;
  brand: string;
  subCategory?: string | null;
  description: string;
  specifications?: string | null;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  imageUrl: string;
  images: string[];
  isFeatured: boolean;
  isBestSeller: boolean;
  badgeText?: string | null;
  servingSize?: string | null;
  servingsPerContainer?: number | null;
  weight?: string | null;
  flavor?: string | null;
  protein?: number;
  carbs?: number;
  fat?: number;
  calories?: number;
  sugar?: number;
  dietaryTags?: string;
  categoryId: string;
  createdAt: Date | string;
}

export interface IOrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  packType?: string;
}

export interface IOrderStatusLog {
  id: string;
  orderId: string;
  status: OrderStatus;
  notes?: string | null;
  changedBy: string;
  createdAt: Date | string;
}

export interface ITransaction {
  id: string;
  orderId: string;
  gateway: PaymentGateway;
  gatewayRefId?: string | null;
  paymentType?: string | null;
  amount: number;
  status: PaymentStatus;
  rawWebhookData?: Record<string, any> | null;
  paidAt?: Date | string | null;
  createdAt: Date | string;
}

export interface IOrder {
  id: string;
  orderNumber: string;
  trackingToken: string;
  userId?: string | null;
  recipientName: string;
  recipientPhone: string;
  recipientEmail: string;
  shippingAddress: string;
  district?: string | null;
  city: string;
  province?: string | null;
  postalCode: string;
  courierName: string;
  trackingNumber?: string | null;
  status: OrderStatus;
  subtotal: number;
  shippingCost: number;
  discount: number;
  totalAmount: number;
  notes?: string | null;
  items: IOrderItem[];
  statusLogs?: IOrderStatusLog[];
  transactions?: ITransaction[];
  createdAt: Date | string;
}

export interface IReview {
  id: string;
  productId: string;
  userId?: string | null;
  authorName: string;
  rating: number;
  comment: string;
  isVerified: boolean;
  createdAt: Date | string;
}
