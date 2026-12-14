import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ProductListing } from '../../../../core/models/product-listing.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: ProductListing;
  @Input() isWishlisted = false;

  @Output() toggleWishlist = new EventEmitter<ProductListing>();
  @Output() addToCart = new EventEmitter<ProductListing>();

  protected get tagClasses(): string {
    switch (this.product.tag) {
      case 'Bestseller':
        return 'bg-blue-700 text-white';
      case 'Low Stock':
        return 'bg-amber-500 text-white';
      case 'Sale':
        return 'bg-red-500 text-white';
      case 'In Stock':
      default:
        return 'bg-emerald-500 text-white';
    }
  }

  protected onToggleWishlist(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.toggleWishlist.emit(this.product);
  }

  protected onAddToCart(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    this.addToCart.emit(this.product);
  }
}
