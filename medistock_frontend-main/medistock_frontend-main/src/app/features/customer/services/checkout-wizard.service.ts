import { Injectable, computed, signal } from '@angular/core';
import { CartItem, ConfirmedOrder, DeliveryAddress, NewAddressForm, OrderTotals, PaymentMethod, PrescriptionUpload } from '../../../core/models/checkout.model';


const MOCK_CART: CartItem[] = [
  {
    id: '1',
    name: 'Amoxicillin 500mg Capsules',
    sku: 'AMX-500-100',
    qty: 2,
    unitPrice: 45.0,
    requiresPrescription: true,
  },
  {
    id: '2',
    name: 'Atorvastatin 20mg Tablets',
    sku: 'ATV-20-90',
    qty: 1,
    unitPrice: 22.5,
    requiresPrescription: true,
  },
  {
    id: '3',
    name: 'Surgical Masks (Box of 50)',
    sku: 'MSK-3PLY-50',
    qty: 5,
    unitPrice: 12.5,
    requiresPrescription: false,
  },
  {
    id: '4',
    name: 'Digital Thermometer, Contactless',
    sku: 'THM-IR-01',
    qty: 1,
    unitPrice: 35.0,
    requiresPrescription: false,
  },
];

const DELIVERY_FEE = 45.0;

let addressCounter = 0;

@Injectable({ providedIn: 'root' })
export class CheckoutWizardService {
  private readonly cartSig = signal<CartItem[]>(MOCK_CART);

  private readonly addressesSig = signal<DeliveryAddress[]>([
    {
      id: 'primary',
      label: 'Primary Clinic',
      address1: '123 Medical Center Blvd',
      address2: 'Suite 400',
      city: 'Healthcare City',
      district: 'HC',
      postalCode: '90210',
      isPrimary: true,
    },
  ]);

  private readonly selectedAddressIdSig = signal<string>('primary');
  private readonly prescriptionsSig = signal<PrescriptionUpload[]>([]);
  private readonly paymentMethodSig = signal<PaymentMethod>(PaymentMethod.ONLINE);
  private readonly confirmedOrderSig = signal<ConfirmedOrder | null>(null);

  readonly cart = this.cartSig.asReadonly();
  readonly addresses = this.addressesSig.asReadonly();
  readonly selectedAddressId = this.selectedAddressIdSig.asReadonly();
  readonly prescriptions = this.prescriptionsSig.asReadonly();
  readonly paymentMethod = this.paymentMethodSig.asReadonly();
  readonly confirmedOrder = this.confirmedOrderSig.asReadonly();

  readonly selectedAddress = computed(
    () => this.addressesSig().find((a) => a.id === this.selectedAddressIdSig()) ?? null,
  );

  readonly itemsRequiringPrescription = computed(() =>
    this.cartSig().filter((item) => item.requiresPrescription),
  );

  readonly allPrescriptionsUploaded = computed(() =>
    this.itemsRequiringPrescription().every((item) =>
      this.prescriptionsSig().some((p) => p.itemId === item.id),
    ),
  );

  readonly totals = computed<OrderTotals>(() => {
    const subtotal = this.cartSig().reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
    const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0;
    const discount = 0;
    const tax = 0;

    return {
      subtotal,
      deliveryFee,
      discount,
      tax,
      total: subtotal + deliveryFee + tax - discount,
    };
  });

  selectAddress(addressId: string): void {
    this.selectedAddressIdSig.set(addressId);
  }

  addAddress(value: NewAddressForm): DeliveryAddress {
    const newAddress: DeliveryAddress = {
      id: `addr-${++addressCounter}`,
      label: value.label || 'New Address',
      address1: value.address1,
      address2: value.address2,
      city: value.city,
      district: value.district,
      postalCode: value.postalCode,
    };

    this.addressesSig.update((list) => [...list, newAddress]);
    this.selectedAddressIdSig.set(newAddress.id);

    return newAddress;
  }

  uploadPrescription(itemId: string, fileName: string): void {
    this.prescriptionsSig.update((list) => [
      ...list.filter((p) => p.itemId !== itemId),
      { itemId, fileName, uploadedAt: new Date().toISOString() },
    ]);
  }

  removePrescription(itemId: string): void {
    this.prescriptionsSig.update((list) => list.filter((p) => p.itemId !== itemId));
  }

  setPaymentMethod(method: PaymentMethod): void {
    this.paymentMethodSig.set(method);
  }

  confirmOrder(): ConfirmedOrder {
    const address = this.selectedAddress();

    if (!address) {
      throw new Error('A delivery address must be selected before confirming the order.');
    }

    const order: ConfirmedOrder = {
      orderNumber: `#ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      orderDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      orderRef: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      paymentMethod: this.paymentMethodSig(),
      address,
      items: this.cartSig(),
      totals: this.totals(),
    };

    this.confirmedOrderSig.set(order);

    return order;
  }

  reset(): void {
    this.prescriptionsSig.set([]);
    this.confirmedOrderSig.set(null);
  }
}
