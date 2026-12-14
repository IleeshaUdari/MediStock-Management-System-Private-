
import { OrderPaymentInfo, OrderPrescriptionInfo, OrderStatus } from './order.model';

export interface OrderListItemDto {
  id: number;
  order_number: string;
  status: OrderStatus;
  total_amount: number;
  item_count: number;
  requires_prescription_review: boolean;
  payment_method: string | null;
  payment_status: string | null;
  customer_name: string;
  customer_email: string | null;
  created_at: string;
}


export interface OrderItemDto {
  id: number;
  pharmacy_medicine_id: number | null;
  medicine_name_snapshot: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export type PaymentDto = OrderPaymentInfo;
export type PrescriptionDto = OrderPrescriptionInfo;

export interface InvoiceDto {
  id: number;
  invoice_number: string;
  file_url: string;
  generated_at: string;
}

export interface OrderDetailDto {
  id: number;
  order_number: string;
  customer_id: number;
  pharmacy_id: number;
  status: OrderStatus;

  subtotal: number;
  delivery_fee: number;
  discount_amount: number;
  total_amount: number;
  customer_notes: string | null;
  cancelled_reason: string | null;

  recipient_name: string | null;
  recipient_phone: string | null;
  recipient_email: string | null;
  delivery_address_line1: string | null;
  delivery_address_line2: string | null;
  delivery_city: string | null;
  delivery_district: string | null;

  confirmed_at: string | null;
  expected_delivery_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;

  items: OrderItemDto[];
  payment: OrderPaymentInfo | null;
  prescription: OrderPrescriptionInfo | null;
  invoice: InvoiceDto | null;
}

export interface PrescriptionReviewRequestDto {
  decision: 'approved' | 'rejected';
  rejection_reason?: string | null;
}

export interface OrderCancelRequestDto {
  reason?: string | null;
}

export interface OrderStatusUpdateRequestDto {
  status: 'processing' | 'ready_for_pickup' | 'out_for_delivery' | 'delivered' | 'completed';
}
