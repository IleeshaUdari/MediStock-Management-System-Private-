
import { OrderDetailDto, OrderListItemDto } from '../../../core/models/order-api.model';
import {
  OrderItem,
  PaymentStatus,
  PharmacyOrder,
  PharmacyOrderDetail,
} from '../../../core/models/order.model';

export function mapOrderListItemDto(dto: OrderListItemDto): PharmacyOrder {
  return {
    id: dto.id,
    orderNumber: dto.order_number,
    customerName: dto.customer_name,
    customerEmail: dto.customer_email,
    date: new Date(dto.created_at),
    itemCount: dto.item_count,
    total: Number(dto.total_amount),
    paymentMethod: dto.payment_method,
    paymentStatus: (dto.payment_status as PaymentStatus) ?? null,
    status: dto.status,
    requiresPrescriptionReview: dto.requires_prescription_review,
  };
}

export function mapOrderDetailDto(dto: OrderDetailDto): PharmacyOrderDetail {
  const items: OrderItem[] = dto.items.map((item) => ({
    id: item.id,
    pharmacyMedicineId: item.pharmacy_medicine_id,
    name: item.medicine_name_snapshot,
    unitPrice: Number(item.unit_price),
    quantity: item.quantity,
    subtotal: Number(item.subtotal),
  }));

  const addressParts = [
    dto.delivery_address_line1,
    dto.delivery_address_line2,
    dto.delivery_city,
    dto.delivery_district,
  ].filter((part): part is string => !!part);

  return {
    id: dto.id,
    orderNumber: dto.order_number,
    status: dto.status,
    subtotal: Number(dto.subtotal),
    deliveryFee: Number(dto.delivery_fee),
    discountAmount: Number(dto.discount_amount),
    total: Number(dto.total_amount),
    customerNotes: dto.customer_notes,
    cancelledReason: dto.cancelled_reason,
    recipientName: dto.recipient_name ?? 'Customer',
    recipientPhone: dto.recipient_phone ?? '-',
    recipientEmail: dto.recipient_email,
    deliveryAddress: addressParts.join(', ') || '-',
    confirmedAt: dto.confirmed_at ? new Date(dto.confirmed_at) : null,
    expectedDeliveryAt: dto.expected_delivery_at ? new Date(dto.expected_delivery_at) : null,
    deliveredAt: dto.delivered_at ? new Date(dto.delivered_at) : null,
    cancelledAt: dto.cancelled_at ? new Date(dto.cancelled_at) : null,
    createdAt: new Date(dto.created_at),
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    payment: dto.payment,
    prescription: dto.prescription,
    invoiceUrl: dto.invoice?.file_url ?? null,
  };
}
