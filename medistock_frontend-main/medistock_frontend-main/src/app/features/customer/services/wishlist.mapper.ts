import { WishlistItemResponseDto, WishlistResponseDto } from '../../../core/models/wishlist-api.model';
import { WishlistItem } from '../../../core/models/wishlist.model';

export function toWishlistItem(dto: WishlistItemResponseDto): WishlistItem {
  return {
    id: String(dto.id),
    pharmacyMedicineId: dto.pharmacy_medicine_id,
    medicineId: dto.medicine_id,
    name: dto.name,
    category: dto.category ?? 'General',
    price: Number(dto.price),
    rating: dto.rating ?? 0,
    imageUrl: dto.image_url ?? 'assets/products/placeholder.png',
    stockStatus: dto.stock_status,
    addedAt: dto.added_at,
  };
}

export function toWishlistItems(dto: WishlistResponseDto): WishlistItem[] {
  return dto.items.map(toWishlistItem);
}
