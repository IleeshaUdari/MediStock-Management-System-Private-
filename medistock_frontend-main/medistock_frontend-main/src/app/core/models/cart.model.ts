export type CartItemAvailability = 'in_stock' | 'low_stock' | 'out_of_stock';

export const CART_AVAILABILITY_LABELS: Record<CartItemAvailability, string> = {
  in_stock: 'In Stock',
  low_stock: 'Low Stock',
  out_of_stock: 'Out of Stock',
};

export interface CartItem {
  id: string;
  pharmacyMedicineId: number;
  medicineId: number;
  name: string;
  sku: string;
  variant?: string;
  category?: string;
  availability: CartItemAvailability;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  lineSubtotal: number;
  availableStock: number;
  addedAt: string;
}

export interface OrderSummary {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  estimatedTax: number;
  total: number;
}


export interface CartItemDto {
  id: number;
  pharmacy_medicine_id: number;
  medicine_id: number;
  name: string;
  sku: string | null;
  variant: string | null;
  category: string | null;
  unit_price: number;
  quantity: number;
  line_subtotal: number;
  image_url: string | null;
  stock_status: CartItemAvailability;
  available_stock: number;
  added_at: string;
}

export interface CartResponseDto {
  id: number;
  customer_id: number;
  items: CartItemDto[];
  item_count: number;
  subtotal: number;
  created_at: string;
  updated_at: string;
}

export interface CartItemAddRequestDto {
  pharmacy_medicine_id: number;
  quantity?: number;
}

export interface CartItemQuantityUpdateRequestDto {
  quantity: number;
}

const FALLBACK_IMAGE = 'assets/products/placeholder.png';

export function mapCartItemDto(dto: CartItemDto): CartItem {
  return {
    id: String(dto.id),
    pharmacyMedicineId: dto.pharmacy_medicine_id,
    medicineId: dto.medicine_id,
    name: dto.name,
    sku: dto.sku ?? '',
    variant: dto.variant ?? undefined,
    category: dto.category ?? undefined,
    availability: dto.stock_status,
    imageUrl: dto.image_url ?? FALLBACK_IMAGE,
    unitPrice: Number(dto.unit_price),
    quantity: dto.quantity,
    lineSubtotal: Number(dto.line_subtotal),
    availableStock: dto.available_stock,
    addedAt: dto.added_at,
  };
}
