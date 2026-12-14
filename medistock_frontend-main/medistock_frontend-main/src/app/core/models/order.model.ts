export enum OrderStatus {
  PENDING = 'pending',
  PENDING_PAYMENT = 'pending_payment',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  READY_FOR_PICKUP = 'ready_for_pickup',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  RETURNED = 'returned',
  REFUNDED = 'refunded',
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: 'Pending Review',
  [OrderStatus.PENDING_PAYMENT]: 'Pending Payment',
  [OrderStatus.CONFIRMED]: 'Confirmed',
  [OrderStatus.PROCESSING]: 'Processing',
  [OrderStatus.READY_FOR_PICKUP]: 'Ready for Pickup',
  [OrderStatus.OUT_FOR_DELIVERY]: 'Out for Delivery',
  [OrderStatus.DELIVERED]: 'Delivered',
  [OrderStatus.COMPLETED]: 'Completed',
  [OrderStatus.CANCELLED]: 'Cancelled',
  [OrderStatus.RETURNED]: 'Returned',
  [OrderStatus.REFUNDED]: 'Refunded',
};

export enum PaymentStatus {
  PENDING = 'pending',
  AUTHORIZED = 'authorized',
  PAID = 'paid',
  FAILED = 'failed',
  PARTIALLY_REFUNDED = 'partially_refunded',
  REFUNDED = 'refunded',
  VOIDED = 'voided',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.PENDING]: 'Pending',
  [PaymentStatus.AUTHORIZED]: 'Authorized',
  [PaymentStatus.PAID]: 'Paid',
  [PaymentStatus.FAILED]: 'Failed',
  [PaymentStatus.PARTIALLY_REFUNDED]: 'Partially Refunded',
  [PaymentStatus.REFUNDED]: 'Refunded',
  [PaymentStatus.VOIDED]: 'Voided',
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: 'Cash on Delivery',
  card: 'Online Payment',
  bank_transfer: 'Bank Transfer',
  mobile_wallet: 'Mobile Wallet',
  wallet_credit: 'Wallet Credit',
};

export type OrderSortKey = 'date' | 'total' | 'customerName' | 'status';

export const NEXT_STATUS_OPTIONS: Partial<Record<OrderStatus, { value: OrderStatus; label: string }[]>> = {
  [OrderStatus.CONFIRMED]: [{ value: OrderStatus.PROCESSING, label: 'Start Processing' }],
  [OrderStatus.PROCESSING]: [
    { value: OrderStatus.READY_FOR_PICKUP, label: 'Mark Ready for Pickup' },
    { value: OrderStatus.OUT_FOR_DELIVERY, label: 'Send Out for Delivery' },
  ],
  [OrderStatus.READY_FOR_PICKUP]: [{ value: OrderStatus.COMPLETED, label: 'Mark Picked Up / Completed' }],
  [OrderStatus.OUT_FOR_DELIVERY]: [{ value: OrderStatus.DELIVERED, label: 'Mark Delivered' }],
  [OrderStatus.DELIVERED]: [{ value: OrderStatus.COMPLETED, label: 'Mark Completed' }],
};

export interface PharmacyOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string | null;
  date: Date;
  itemCount: number;
  total: number;
  paymentMethod: string | null;
  paymentStatus: PaymentStatus | null;
  status: OrderStatus;
  requiresPrescriptionReview: boolean;
}

export interface OrderPaymentInfo {
  id: number;
  payment_method: string;
  amount: number;
  status: PaymentStatus;
  gateway_provider: string | null;
  gateway_reference: string | null;
  paid_at: string | null;
}

export type PrescriptionReviewStatus = 'pending_review' | 'approved' | 'rejected' | 'expired' | 'cancelled';

export interface OrderPrescriptionInfo {
  id: number;
  image_url: string;
  status: PrescriptionReviewStatus;
  rejection_reason: string | null;
  reviewed_at: string | null;
}


export interface OrderItem {
  id: number;
  pharmacyMedicineId: number | null;
  name: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface PharmacyOrderDetail {
  id: number;
  orderNumber: string;
  status: OrderStatus;

  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  total: number;
  customerNotes: string | null;
  cancelledReason: string | null;

  recipientName: string;
  recipientPhone: string;
  recipientEmail: string | null;
  deliveryAddress: string;

  confirmedAt: Date | null;
  expectedDeliveryAt: Date | null;
  deliveredAt: Date | null;
  cancelledAt: Date | null;
  createdAt: Date;

  items: OrderItem[];
  itemCount: number;
  payment: OrderPaymentInfo | null;
  prescription: OrderPrescriptionInfo | null;
  invoiceUrl: string | null;
}


export interface OrderStats {
  totalOrders: number;
  pendingFulfillment: number;
  readyForPickup: number;
  revenueToday: number;
}
