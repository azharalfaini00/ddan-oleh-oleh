export enum AppView {
  STORE = 'STORE',
  MY_ORDERS = 'MY_ORDERS',
  ADMIN = 'ADMIN',
}

export enum OrderStatus {
  WAITING_CONFIRMATION = 'WAITING_CONFIRMATION',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
}

export enum DiscountType {
  PERCENTAGE = 'PERCENTAGE',
  FIXED = 'FIXED',
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  discountPercent: number;
  unit: string;
  origin: string;
  stock: number;
  description: string;
  benefits: string;
  imageUrl?: string;
  visualTheme?: 'medjool' | 'zamzam_pack' | 'khalas' | 'default';
}

export interface BankAccount {
  id: string;
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  branchNote: string;
  isActive: boolean;
}

export interface DiscountPromo {
  id: string;
  code: string;
  title: string;
  type: DiscountType;
  value: number;
  minPurchase: number;
  isActive: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  unit: string;
  unitPriceAfterDiscount: number;
  originalUnitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerNote?: string;
  items: OrderItemSnapshot[];
  itemsSubtotal: number;
  promoCode?: string;
  promoDiscountAmount: number;
  shippingCost: number;
  uniqueCode: number;
  expectedTotal: number;
  submittedAmount: number;
  selectedBankId: string;
  selectedBankLabel: string;
  senderAccountName: string;
  proofImageUrl: string;
  status: OrderStatus;
  failureReason?: string;
  adminNote?: string;
}
