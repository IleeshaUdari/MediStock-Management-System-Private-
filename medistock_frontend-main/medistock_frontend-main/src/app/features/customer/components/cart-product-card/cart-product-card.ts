import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CartItem } from '../../../../core/models/cart.model';

@Component({
  selector: 'app-cart-product-card',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './cart-product-card.html',
})
export class CartProductCardComponent {
  @Input({ required: true }) item!: CartItem;
  @Input() lineSubtotal = 0;
  @Input() busy = false;

  @Output() increment = new EventEmitter<CartItem>();
  @Output() decrement = new EventEmitter<CartItem>();
  @Output() quantityChange = new EventEmitter<{ item: CartItem; quantity: number }>();
  @Output() remove = new EventEmitter<CartItem>();

  protected get availabilityClasses(): string {
    switch (this.item.availability) {
      case 'in_stock':
        return 'bg-emerald-50 text-emerald-700';
      case 'low_stock':
        return 'bg-amber-50 text-amber-600';
      case 'out_of_stock':
      default:
        return 'bg-slate-100 text-slate-500';
    }
  }

  protected onQuantityInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);

    if (!Number.isNaN(value)) {
      this.quantityChange.emit({ item: this.item, quantity: value });
    }
  }
}
