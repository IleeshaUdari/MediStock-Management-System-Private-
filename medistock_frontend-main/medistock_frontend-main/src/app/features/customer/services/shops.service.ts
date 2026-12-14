import { Injectable, computed, signal } from '@angular/core';
import { PharmacyDirectoryItem } from '../../../core/models/pharmacy-directory.model';

const MOCK_PHARMACIES: PharmacyDirectoryItem[] = [
  {
    id: 1,
    name: 'MediCare Central Pharmacy',
    hub: 'North District Hub',
    distanceKm: 1.2,
    rating: 4.9,
    imageUrl:
      'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=600&auto=format&fit=crop',
    badgeIcon: 'medication',
    services: ['Delivery'],
    fulfillment: ['delivery', 'pickup'],
    productCount: 12450,
    fulfillmentTime: '24h Avg',
    isOpenNow: true,
  },
  {
    id: 2,
    name: 'City Central Pharmacy',
    hub: 'Downtown Core',
    distanceKm: 3.5,
    rating: 4.7,
    imageUrl:
      'https://images.unsplash.com/photo-1576602976047-174e57a47881?q=80&w=600&auto=format&fit=crop',
    badgeIcon: 'local_pharmacy',
    services: ['Pickup'],
    fulfillment: ['pickup'],
    productCount: 8200,
    fulfillmentTime: '48h Avg',
    isOpenNow: true,
  },
  {
    id: 3,
    name: 'Apex Surgical Supplies',
    hub: 'Industrial Park East',
    distanceKm: 4.1,
    rating: 4.9,
    imageUrl:
      'https://images.unsplash.com/photo-1583912267550-d6c2ac3196c0?q=80&w=600&auto=format&fit=crop',
    badgeIcon: 'science',
    services: ['Surgical'],
    fulfillment: ['delivery'],
    productCount: 4150,
    fulfillmentTime: '24h Avg',
    isOpenNow: true,
  },
  {
    id: 4,
    name: 'Wellness First',
    hub: 'West End Clinic Hub',
    distanceKm: 5.2,
    rating: 4.8,
    imageUrl:
      'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?q=80&w=600&auto=format&fit=crop',
    badgeIcon: 'healing',
    services: ['Delivery'],
    fulfillment: ['delivery', 'pickup'],
    productCount: 9300,
    fulfillmentTime: '48h Avg',
    isOpenNow: false,
  },
  {
    id: 5,
    name: 'GreenLeaf Pharmacy',
    hub: 'Riverside District',
    distanceKm: 2.4,
    rating: 4.6,
    imageUrl:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=600&auto=format&fit=crop',
    badgeIcon: 'eco',
    services: ['Delivery'],
    fulfillment: ['delivery'],
    productCount: 6800,
    fulfillmentTime: '24h Avg',
    isOpenNow: true,
  },
  {
    id: 6,
    name: 'Unity Health Pharmacy',
    hub: 'South Gate Plaza',
    distanceKm: 3.9,
    rating: 4.5,
    imageUrl:
      'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?q=80&w=600&auto=format&fit=crop',
    badgeIcon: 'add_circle',
    services: ['Pickup'],
    fulfillment: ['pickup'],
    productCount: 5400,
    fulfillmentTime: '48h Avg',
    isOpenNow: true,
  },
  {
    id: 7,
    name: 'Prime Care Pharmacy',
    hub: 'East Wing Medical Hub',
    distanceKm: 4.7,
    rating: 4.8,
    imageUrl:
      'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=600&auto=format&fit=crop&sat=-20',
    badgeIcon: 'vaccines',
    services: ['Delivery'],
    fulfillment: ['delivery', 'pickup'],
    productCount: 11020,
    fulfillmentTime: '24h Avg',
    isOpenNow: true,
  },
  {
    id: 8,
    name: 'HealthPoint Pharmacy',
    hub: 'Northgate Commons',
    distanceKm: 1.8,
    rating: 4.4,
    imageUrl:
      'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?q=80&w=600&auto=format&fit=crop',
    badgeIcon: 'health_and_safety',
    services: ['Pickup'],
    fulfillment: ['pickup'],
    productCount: 3980,
    fulfillmentTime: '48h Avg',
    isOpenNow: false,
  },
  {
    id: 9,
    name: 'CarePlus Enterprise Pharmacy',
    hub: 'Central Business District',
    distanceKm: 2.1,
    rating: 4.9,
    imageUrl:
      'https://images.unsplash.com/photo-1576602976047-174e57a47881?q=80&w=600&auto=format&fit=crop&sat=15',
    badgeIcon: 'local_hospital',
    services: ['Delivery'],
    fulfillment: ['delivery'],
    productCount: 15200,
    fulfillmentTime: '24h Avg',
    isOpenNow: true,
  },
  {
    id: 10,
    name: 'Sunrise Pharmacy',
    hub: 'Harborview Hub',
    distanceKm: 4.4,
    rating: 4.3,
    imageUrl:
      'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?q=80&w=600&auto=format&fit=crop&sat=-15',
    badgeIcon: 'wb_sunny',
    services: ['Pickup'],
    fulfillment: ['pickup'],
    productCount: 4720,
    fulfillmentTime: '48h Avg',
    isOpenNow: true,
  },
  {
    id: 11,
    name: 'MedPlus Superstore',
    hub: 'Old Town Square',
    distanceKm: 3.3,
    rating: 4.7,
    imageUrl:
      'https://images.unsplash.com/photo-1583912267550-d6c2ac3196c0?q=80&w=600&auto=format&fit=crop&sat=-25',
    badgeIcon: 'storefront',
    services: ['Delivery'],
    fulfillment: ['delivery', 'pickup'],
    productCount: 13100,
    fulfillmentTime: '24h Avg',
    isOpenNow: true,
  },
  {
    id: 12,
    name: 'Lakeside Pharmacy',
    hub: 'Lakeview Terrace',
    distanceKm: 4.9,
    rating: 4.5,
    imageUrl:
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=600&auto=format&fit=crop',
    badgeIcon: 'water_drop',
    services: ['Pickup'],
    fulfillment: ['pickup'],
    productCount: 5990,
    fulfillmentTime: '48h Avg',
    isOpenNow: false,
  },
];

@Injectable({ providedIn: 'root' })
export class ShopsService {
  private readonly itemsSig = signal<PharmacyDirectoryItem[]>(MOCK_PHARMACIES);
  private readonly pageSig = signal(1);
  private readonly searchSig = signal('');

  readonly pageSize = 8;

  readonly page = this.pageSig.asReadonly();
  readonly search = this.searchSig.asReadonly();

  readonly filteredItems = computed(() => {
    const term = this.searchSig().trim().toLowerCase();

    if (!term) {
      return this.itemsSig();
    }

    return this.itemsSig().filter(
      (pharmacy) =>
        pharmacy.name.toLowerCase().includes(term) || pharmacy.hub.toLowerCase().includes(term),
    );
  });

  readonly totalItems = computed(() => this.filteredItems().length);

  readonly pagedItems = computed(() => {
    const start = (this.pageSig() - 1) * this.pageSize;
    return this.filteredItems().slice(start, start + this.pageSize);
  });

  setPage(page: number): void {
    this.pageSig.set(page);
  }

  setSearch(term: string): void {
    this.searchSig.set(term);
    this.pageSig.set(1);
  }
}
