import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ProductsService } from '../../services/products.service';
import { WishlistService } from '../../services/wishlist.service';
import { ProductListing } from '../../../../core/models/product-listing.model';
import { ProductCardComponent } from '../../components/product-card/product-card';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';

interface CategoryOption {
  label: string;
  value: string | null;
  icon: string;
}

const RATING_OPTIONS = [4, 3, 2, 1];

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    ProductCardComponent,
    PaginationComponent,
  ],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class ProductsComponent implements OnInit {
  protected searchTerm = '';

  protected readonly categories: CategoryOption[] = [
    { label: 'All Inventory', value: null, icon: 'inventory_2' },
    { label: 'Pharmacy Hubs', value: 'Pharmacy Hubs', icon: 'storefront' },
    { label: 'Medical Supplies', value: 'Medical Supplies', icon: 'medical_services' },
    { label: 'Equipment', value: 'Equipment', icon: 'monitor_heart' },
    { label: 'Specialized Care', value: 'Specialized Care', icon: 'favorite' },
  ];

  protected readonly therapeuticClasses = [
    'Pain Relief',
    'Vitamins',
    'Cold & Flu',
    'Diabetes',
    'Personal Care',
  ];

  protected readonly ratingOptions = RATING_OPTIONS;

  protected minPrice: number | null = null;
  protected maxPrice: number | null = null;

  constructor(protected readonly products: ProductsService, protected readonly wishlist: WishlistService,) {}

  ngOnInit(): void {
    this.wishlist.ensureLoaded();
  }

  protected trackById(_: number, item: ProductListing): number {
    return item.id;
  }

  protected onSearch(): void {
    this.products.setSearch(this.searchTerm);
  }

  protected onPageChange(page: number): void {
    this.products.setPage(page);
  }

  protected selectCategory(value: string | null): void {
    this.products.setCategory(value);
  }

  protected isCategoryActive(value: string | null): boolean {
    return this.products.filters().category === value;
  }

  protected onToggleTherapeuticClass(value: string): void {
    this.products.toggleTherapeuticClass(value);
  }

  protected isTherapeuticClassChecked(value: string): boolean {
    return this.products.filters().therapeuticClasses.includes(value);
  }

  protected applyPriceRange(): void {
    this.products.setPriceRange(this.minPrice, this.maxPrice);
  }

  protected onSelectMinRating(rating: number): void {
    const current = this.products.filters().minRating;
    this.products.setMinRating(current === rating ? null : rating);
  }

  protected onInStockToggle(checked: boolean): void {
    this.products.setInStockOnly(checked);
  }

  protected clearFilters(): void {
    this.searchTerm = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.products.clearFilters();
  }

  protected isWishlisted(product: ProductListing): boolean {
    return this.wishlist.isWishlisted(product.id);
  }

  protected onToggleWishlist(product: ProductListing): void {
    this.wishlist.toggle(product.id);
  }

  protected onAddToCart(_: ProductListing): void {

  }
}
