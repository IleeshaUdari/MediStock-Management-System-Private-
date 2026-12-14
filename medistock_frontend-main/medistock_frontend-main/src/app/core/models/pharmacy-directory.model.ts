export type FulfillmentType = 'delivery' | 'pickup';

export interface PharmacyDirectoryItem {
  id: number;
  name: string;
  hub: string;
  distanceKm: number;
  rating: number;
  imageUrl: string;
  badgeIcon: string;
  services: string[];
  fulfillment: FulfillmentType[];
  productCount: number;
  fulfillmentTime: string;
  isOpenNow: boolean;
}
