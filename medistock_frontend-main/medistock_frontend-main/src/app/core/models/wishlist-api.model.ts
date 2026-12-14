import { StockStatus } from './wishlist.model';

export interface WishlistItemResponseDto {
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

export interface WishlistResponseDto {
  id: number;
  customer_id: number;
  items: WishlistItemResponseDto[];
  total: number;
  created_at: string;
}

export interface WishlistItemAddRequestDto {
  pharmacy_medicine_id: number;
}
