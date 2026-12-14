import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { WishlistItem } from '../../../../core/models/wishlist.model';

@Component({
  selector: 'app-wishlist-product-card',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './wishlist-product-card.html',
})

export class WishlistProductCardComponent {
  @Input({ required: true }) item!: WishlistItem;

  @Output() remove = new EventEmitter<WishlistItem>();
  @Output() addToCart = new EventEmitter<WishlistItem>();

  protected get isOutOfStock(): boolean {

    return this.item.stockStatus === 'out_of_stock';

  }

  protected get stockClasses(): string {

    switch (this.item.stockStatus) {
      case 'in_stock':
        return 'text-emerald-600';
      case 'low_stock':
        return 'text-red-500';
      case 'out_of_stock':
      default:
        return 'text-slate-400';
    }

  }

}
