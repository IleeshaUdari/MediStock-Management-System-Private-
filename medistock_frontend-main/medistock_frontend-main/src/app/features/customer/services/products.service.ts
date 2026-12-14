import { Injectable, computed, signal } from '@angular/core';
import { ProductListing } from '../../../core/models/product-listing.model';

const MOCK_PRODUCTS: ProductListing[] = [
  {
    id: 1,
    name: 'Advanced Sterile Scalpel Kit - Box of 10',
    seller: 'MediTech Supply',
    category: 'Equipment',
    therapeuticClass: 'Personal Care',
    price: 45.0,
    rating: 4.9,
    reviewCount: 1204,
    inStock: true,
    tag: 'In Stock',
    imageUrl:
      'https://images.unsplash.com/photo-1583947215259-38e31be8751f?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 2,
    name: 'ProSeries Digital Sphygmomanometer',
    seller: 'CardioCare Diagnostics',
    category: 'Equipment',
    therapeuticClass: 'Personal Care',
    price: 129.99,
    rating: 4.7,
    reviewCount: 842,
    inStock: true,
    imageUrl:
      'https://images.unsplash.com/photo-1631815589968-fdb09a223b1e?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 3,
    name: 'Nitrile Examination Gloves - Powder Free',
    seller: 'ShieldPro',
    category: 'Medical Supplies',
    therapeuticClass: 'Personal Care',
    price: 18.5,
    rating: 4.8,
    reviewCount: 3108,
    inStock: true,
    tag: 'Bestseller',
    imageUrl:
      'https://images.unsplash.com/photo-1584362917165-526a968579e8?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 4,
    name: 'Infrared Non-Contact Clinical Thermometer',
    seller: 'ThermoTech',
    category: 'Equipment',
    therapeuticClass: 'Personal Care',
    price: 54.0,
    rating: 4.6,
    reviewCount: 512,
    inStock: true,
    imageUrl:
      'https://images.unsplash.com/photo-1584744982491-665216d95f8b?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 5,
    name: 'Paracetamol 500mg Tablets - 100 Count',
    seller: 'PharmaCorp Ltd.',
    category: 'Medical Supplies',
    therapeuticClass: 'Pain Relief',
    price: 4.99,
    rating: 4.8,
    reviewCount: 960,
    inStock: true,
    tag: 'In Stock',
    imageUrl:
      'https://images.unsplash.com/photo-1550572017-edd951b55104?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 6,
    name: 'Vitamin C 1000mg Effervescent Tablets',
    seller: 'HealthPlus Nutrition',
    category: 'Medical Supplies',
    therapeuticClass: 'Vitamins',
    price: 12.5,
    rating: 4.9,
    reviewCount: 580,
    inStock: true,
    imageUrl:
      'https://images.unsplash.com/photo-1616671276441-2f2c277b8bf6?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 7,
    name: 'N95 Medical Face Masks - 20 Pack',
    seller: 'SafeGuard Health',
    category: 'Medical Supplies',
    therapeuticClass: 'Personal Care',
    price: 18.99,
    rating: 4.6,
    reviewCount: 730,
    inStock: false,
    tag: 'Low Stock',
    imageUrl:
      'https://images.unsplash.com/photo-1584634731339-252c581abfc5?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 8,
    name: 'Digital Pulse Oximeter - Fingertip',
    seller: 'CardioCare Diagnostics',
    category: 'Equipment',
    therapeuticClass: 'Personal Care',
    price: 29.5,
    rating: 4.7,
    reviewCount: 1440,
    inStock: true,
    tag: 'Bestseller',
    imageUrl:
      'https://images.unsplash.com/photo-1583912267550-d6c2ac3196c0?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 9,
    name: 'Children\u2019s Cold & Flu Relief Syrup',
    seller: 'KidsCare Pharma',
    category: 'Medical Supplies',
    therapeuticClass: 'Cold & Flu',
    price: 8.75,
    rating: 4.5,
    reviewCount: 312,
    inStock: true,
    imageUrl:
      'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 10,
    name: 'Blood Glucose Monitoring Kit',
    seller: 'GlucoTrack',
    category: 'Equipment',
    therapeuticClass: 'Diabetes',
    price: 64.0,
    rating: 4.8,
    reviewCount: 654,
    inStock: true,
    tag: 'In Stock',
    imageUrl:
      'https://images.unsplash.com/photo-1576671081837-49000212a370?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 11,
    name: 'Elastic Compression Bandage Roll',
    seller: 'ShieldPro',
    category: 'Medical Supplies',
    therapeuticClass: 'Personal Care',
    price: 6.25,
    rating: 4.4,
    reviewCount: 198,
    inStock: true,
    imageUrl:
      'https://images.unsplash.com/photo-1603398938378-e54eab446dde?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 12,
    name: 'Multivitamin Daily Gummies - 60 Count',
    seller: 'HealthPlus Nutrition',
    category: 'Medical Supplies',
    therapeuticClass: 'Vitamins',
    price: 15.4,
    rating: 4.7,
    reviewCount: 890,
    inStock: true,
    imageUrl:
      'https://images.unsplash.com/photo-1550572017-9a55e3d61c5c?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 13,
    name: 'Surgical Face Mask - 50 Pack',
    seller: 'SafeGuard Health',
    category: 'Medical Supplies',
    therapeuticClass: 'Personal Care',
    price: 9.99,
    rating: 4.5,
    reviewCount: 421,
    inStock: true,
    imageUrl:
      'https://images.unsplash.com/photo-1600091166971-7f9faad6c1e2?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 14,
    name: 'Orthopedic Wrist Support Brace',
    seller: 'MediTech Supply',
    category: 'Equipment',
    therapeuticClass: 'Personal Care',
    price: 22.0,
    rating: 4.6,
    reviewCount: 267,
    inStock: true,
    imageUrl:
      'https://images.unsplash.com/photo-1576765607924-3f7b1b3b3b2b?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 15,
    name: 'Allergy Relief Antihistamine Tablets',
    seller: 'PharmaCorp Ltd.',
    category: 'Medical Supplies',
    therapeuticClass: 'Cold & Flu',
    price: 7.5,
    rating: 4.4,
    reviewCount: 355,
    inStock: true,
    imageUrl:
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=500&auto=format&fit=crop',
  },
  {
    id: 16,
    name: 'Insulin Cooling Travel Case',
    seller: 'GlucoTrack',
    category: 'Specialized Care',
    therapeuticClass: 'Diabetes',
    price: 38.0,
    rating: 4.8,
    reviewCount: 176,
    inStock: true,
    tag: 'In Stock',
    imageUrl:
      'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=500&auto=format&fit=crop',
  },
];

export interface ProductFilters {
  category: string | null;
  therapeuticClasses: string[];
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  inStockOnly: boolean;
}

const DEFAULT_FILTERS: ProductFilters = {
  category: null,
  therapeuticClasses: [],
  minPrice: null,
  maxPrice: null,
  minRating: null,
  inStockOnly: false,
};

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly itemsSig = signal<ProductListing[]>(MOCK_PRODUCTS);
  private readonly pageSig = signal(1);
  private readonly searchSig = signal('');
  private readonly filtersSig = signal<ProductFilters>({ ...DEFAULT_FILTERS });

  readonly pageSize = 12;

  readonly page = this.pageSig.asReadonly();
  readonly search = this.searchSig.asReadonly();
  readonly filters = this.filtersSig.asReadonly();

  readonly filteredItems = computed(() => {
    const term = this.searchSig().trim().toLowerCase();
    const filters = this.filtersSig();

    return this.itemsSig().filter((product) => {
      if (term && !product.name.toLowerCase().includes(term)) {
        return false;
      }

      if (filters.category && product.category !== filters.category) {
        return false;
      }

      if (
        filters.therapeuticClasses.length > 0 &&
        !filters.therapeuticClasses.includes(product.therapeuticClass)
      ) {
        return false;
      }

      if (filters.minPrice !== null && product.price < filters.minPrice) {
        return false;
      }

      if (filters.maxPrice !== null && product.price > filters.maxPrice) {
        return false;
      }

      if (filters.minRating !== null && product.rating < filters.minRating) {
        return false;
      }

      if (filters.inStockOnly && !product.inStock) {
        return false;
      }

      return true;
    });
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

  setCategory(category: string | null): void {
    this.filtersSig.update((f) => ({ ...f, category }));
    this.pageSig.set(1);
  }

  toggleTherapeuticClass(value: string): void {
    this.filtersSig.update((f) => {
      const has = f.therapeuticClasses.includes(value);
      return {
        ...f,
        therapeuticClasses: has
          ? f.therapeuticClasses.filter((v) => v !== value)
          : [...f.therapeuticClasses, value],
      };
    });
    this.pageSig.set(1);
  }

  setPriceRange(minPrice: number | null, maxPrice: number | null): void {
    this.filtersSig.update((f) => ({ ...f, minPrice, maxPrice }));
    this.pageSig.set(1);
  }

  setMinRating(minRating: number | null): void {
    this.filtersSig.update((f) => ({ ...f, minRating }));
    this.pageSig.set(1);
  }

  setInStockOnly(inStockOnly: boolean): void {
    this.filtersSig.update((f) => ({ ...f, inStockOnly }));
    this.pageSig.set(1);
  }

  clearFilters(): void {
    this.filtersSig.set({ ...DEFAULT_FILTERS });
    this.searchSig.set('');
    this.pageSig.set(1);
  }
}
