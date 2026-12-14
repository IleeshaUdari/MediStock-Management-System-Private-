import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CartService } from '../../services/cart-service';
import { CartItem } from '../../../../core/models/cart.model';
import { CartProductCardComponent } from '../../components/cart-product-card/cart-product-card';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    CartProductCardComponent,
    PaginationComponent,
  ],
  templateUrl: './cart.html',
})
export class CartComponent implements OnInit {

  constructor(protected readonly cart: CartService, protected readonly router: Router) {}

  ngOnInit(): void {
    this.cart.refresh().subscribe();
  }

  protected trackById(_: number, item: CartItem): string {
    return item.id;
  }

  protected onIncrement(item: CartItem): void {
    this.cart.increment(item.id);
  }

  protected onDecrement(item: CartItem): void {
    this.cart.decrement(item.id);
  }

  protected onQuantityChange(event: { item: CartItem; quantity: number }): void {
    this.cart.setQuantity(event.item.id, event.quantity);
  }

  protected onRemove(item: CartItem): void {
    this.cart.remove(item.id);
  }

  protected onPageChange(page: number): void {
    this.cart.setPage(page);
  }

  protected onNotesChange(value: string): void {
    this.cart.setNotes(value);
  }

  protected proceedToCheckout(): void {
    this.router.navigate(['checkout/step-one']);
  }
}
