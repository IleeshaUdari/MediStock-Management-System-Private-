import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';
import { WishlistItem } from '../../../../core/models/wishlist.model';
import { WishlistProductCardComponent } from '../../components/wishlist-product-card/wishlist-product-card';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatIconModule,
    MatButtonModule,
    MatSnackBarModule,
    WishlistProductCardComponent,
    PaginationComponent,
  ],
  templateUrl: './wishlist.html',
})
export class WishlistComponent implements OnInit {
  constructor(
    protected readonly wishlist: WishlistService,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.wishlist.refresh().subscribe();
  }

  protected trackById(_: number, item: WishlistItem): string {
    return item.id;
  }

  protected onRemove(item: WishlistItem): void {
    this.wishlist.remove(item.id);
  }

  protected onAddToCart(item: WishlistItem): void {
    this.wishlist.addToCart(
      item,
      () => this.snackBar.open(`${item.name} added to cart.`, 'Dismiss', { duration: 3000 }),
      (message) => this.snackBar.open(message, 'Dismiss', { duration: 3500 }),
    );
  }

  protected onPageChange(page: number): void {
    this.wishlist.setPage(page);
  }
}
