export type ProductTag = 'In Stock' | 'Bestseller' | 'Low Stock' | 'Sale';

export interface ProductListing {
  id: number;
  name: string;
  seller: string;
  category: string;
  therapeuticClass: string;
  price: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  tag?: ProductTag;
  imageUrl: string;
}
