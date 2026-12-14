export interface CartItem {
  id: string;
  name: string;
  sku: string;
  qty: number;
  unitPrice: number;
  requiresPrescription: boolean;
  image?: string;
}

export interface DeliveryAddress {
  id: string;
  label: string;
  address1: string;
  address2?: string;
  city: string;
  district: string;
  postalCode: string;
  isPrimary?: boolean;
}

export interface NewAddressForm {
  label: string;
  address1: string;
  address2?: string;
  city: string;
  district: string;
  postalCode: string;
}

export interface PrescriptionUpload {
  itemId: string;
  fileName: string;
  uploadedAt: string;
}

export enum PaymentMethod {
  ONLINE = 'online',
  COD = 'cod',
}

export interface OrderTotals {
  subtotal: number;
  deliveryFee: number;
  discount: number;
  tax: number;
  total: number;
}

export interface ConfirmedOrder {
  orderNumber: string;
  orderDate: string;
  orderRef: string;
  paymentMethod: PaymentMethod;
  address: DeliveryAddress;
  items: CartItem[];
  totals: OrderTotals;
}
