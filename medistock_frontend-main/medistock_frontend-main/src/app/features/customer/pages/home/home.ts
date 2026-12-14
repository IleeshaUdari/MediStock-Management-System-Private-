import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { WishlistService } from '../../services/wishlist.service';
import { CatalogProduct, PRODUCT_CATALOG } from '../../../../core/data/product-catalog';

interface Category {
  title: string;
  subtitle?: string;
  icon: string;
  isFeatured?: boolean;
}

interface Pharmacy {
  name: string;
  location: string;
  rating: number;
  verified: boolean;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSnackBarModule,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements OnInit {
  constructor(
    private readonly router: Router,
    private readonly snackBar: MatSnackBar,
    protected readonly wishlist: WishlistService,
  ) {}

  categories: Category[] = [
    { title: 'Vitamins & Supplements', icon: 'medication' },
    { title: 'Personal Care', icon: 'sanitizer' },
    { title: 'Baby Care', icon: 'child_care' },
    { title: 'Medical Devices', icon: 'monitor_heart' },
    { title: 'First Aid', icon: 'medical_services' },
  ];

  featuredProducts: CatalogProduct[] = PRODUCT_CATALOG;

  pharmacies: Pharmacy[] = [
    {
      name: 'MediCare Pharmacy',
      location: 'Downtown, Medical District',
      rating: 4.9,
      verified: true,
    },
    { name: 'HealthPlus Pharmacy', location: 'Suburban Mall', rating: 4.7, verified: true },
    { name: 'City Pharma', location: 'East Central', rating: 4.8, verified: true },
  ];

  ngOnInit(): void {
    this.wishlist.ensureLoaded();
  }

  protected isWishlisted(product: CatalogProduct): boolean {
    return this.wishlist.isWishlisted(product.pharmacyMedicineId);
  }

  protected viewProduct(product: CatalogProduct): void {
    this.router.navigate(['/product-view', product.pharmacyMedicineId]);
  }

  protected onToggleWishlist(event: Event, product: CatalogProduct): void {
    event.stopPropagation();
    this.wishlist.toggle(product.pharmacyMedicineId, (message) => {
      this.snackBar.open(message, 'Dismiss', { duration: 4000 });
    });
  }
}
