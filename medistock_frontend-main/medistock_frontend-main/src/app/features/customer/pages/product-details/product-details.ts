import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { WishlistService } from '../../services/wishlist.service';
import {
  CatalogProduct,
  PRODUCT_CATALOG,
  getProductById,
} from '../../../../core/data/product-catalog';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatBadgeModule,
    MatSnackBarModule,
  ],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss',
})
export class ProductDetailsComponent implements OnInit {
  product: CatalogProduct = PRODUCT_CATALOG[0];

  selectedImageIndex: number = 0;
  quantity: number = 1;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly snackBar: MatSnackBar,
    protected readonly wishlist: WishlistService,
  ) {}

  ngOnInit(): void {
    this.wishlist.ensureLoaded();

    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      const id = idParam ? Number(idParam) : NaN;
      const found = Number.isFinite(id) ? getProductById(id) : undefined;

      this.product = found ?? PRODUCT_CATALOG[0];
      this.selectedImageIndex = 0;
      this.quantity = 1;
    });
  }

  protected get isWishlisted(): boolean {
    return this.wishlist.isWishlisted(this.product.pharmacyMedicineId);
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  incrementQuantity(): void {
    this.quantity++;
  }

  decrementQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {}

  toggleWishlist(): void {
    this.wishlist.toggle(this.product.pharmacyMedicineId, (message) => {
      this.snackBar.open(message, 'Dismiss', { duration: 4000 });
    });
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }
}
