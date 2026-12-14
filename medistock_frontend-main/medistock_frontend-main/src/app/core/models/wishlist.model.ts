export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  in_stock: 'In Stock',
  low_stock: 'Low Stock',
  out_of_stock: 'Out of Stock',
};

// Shape used throughout the UI (templates rely on these exact field names).
export interface WishlistItem {
  id: string;
  pharmacyMedicineId: number;
  medicineId: number;
  name: string;
  category: string;
  price: number;
  rating: number;
  imageUrl: string;
  stockStatus: StockStatus;
  addedAt: string;
}

// Raw shape returned by the backend (app/schemas/wishlist_schema.py -> WishlistItemResponse)
export interface WishlistItemDto {
  id: number;
  pharmacy_medicine_id: number;
  medicine_id: number;
  name: string;
  category: string | null;
  price: number;
  rating: number;
  image_url: string | null;
  stock_status: StockStatus;
  added_at: string;
}

// Raw shape returned by the backend (app/schemas/wishlist_schema.py -> WishlistResponse)
export interface WishlistResponseDto {
  id: number;
  customer_id: number;
  items: WishlistItemDto[];
  total: number;
  created_at: string;
}

const FALLBACK_IMAGE = 'assets/products/placeholder.png';

export function mapWishlistItemDto(dto: WishlistItemDto): WishlistItem {
  return {
    id: String(dto.id),
    pharmacyMedicineId: dto.pharmacy_medicine_id,
    medicineId: dto.medicine_id,
    name: dto.name,
    category: dto.category ?? 'General',
    price: Number(dto.price),
    rating: dto.rating ?? 0,
    imageUrl: dto.image_url ?? FALLBACK_IMAGE,
    stockStatus: dto.stock_status,
    addedAt: dto.added_at,
  };
}
