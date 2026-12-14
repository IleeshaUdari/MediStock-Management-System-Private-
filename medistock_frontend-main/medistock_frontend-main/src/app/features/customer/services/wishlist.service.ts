import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';
import { CartService } from './cart-service';
import { WishlistItem, WishlistResponseDto, mapWishlistItemDto } from '../../../core/models/wishlist.model';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly api = inject(ApiService);
  private readonly cart = inject(CartService);

  private readonly itemsSig = signal<WishlistItem[]>([]);
  private readonly pageSig = signal(1);
  private readonly loadingSig = signal(false);
  private readonly loadedSig = signal(false);
  private readonly errorSig = signal<string | null>(null);

  readonly pageSize = 8;

  readonly items = this.itemsSig.asReadonly();
  readonly page = this.pageSig.asReadonly();
  readonly loading = this.loadingSig.asReadonly();
  readonly loaded = this.loadedSig.asReadonly();
  readonly error = this.errorSig.asReadonly();

  readonly totalItems = computed(() => this.itemsSig().length);

  readonly pagedItems = computed(() => {
    const start = (this.pageSig() - 1) * this.pageSize;
    return this.itemsSig().slice(start, start + this.pageSize);
  });

  readonly wishlistedMedicineIds = computed(
    () => new Set(this.itemsSig().map((item) => item.pharmacyMedicineId)),
  );

  setPage(page: number): void {
    this.pageSig.set(page);
  }

  isWishlisted(pharmacyMedicineId: number): boolean {
    return this.wishlistedMedicineIds().has(pharmacyMedicineId);
  }

  ensureLoaded(): void {
    if (this.loadedSig() || this.loadingSig()) {
      return;
    }

    this.refresh().subscribe();
  }

  refresh(): Observable<WishlistItem[]> {
    this.loadingSig.set(true);
    this.errorSig.set(null);

    return this.api.get<WishlistResponseDto>('/wishlist').pipe(
      map((res) => res.items.map(mapWishlistItemDto)),
      tap((items) => {
        this.itemsSig.set(items);
        this.loadedSig.set(true);
        this.loadingSig.set(false);
      }),
      catchError((err) => {
        this.loadingSig.set(false);
        this.errorSig.set('Could not load your wishlist. Please try again.');
        console.error('Failed to load wishlist', err);
        return of([]);
      }),
    );
  }

  add(pharmacyMedicineId: number): Observable<WishlistItem[]> {
    return this.api
      .post<WishlistResponseDto>('/wishlist/items', { pharmacy_medicine_id: pharmacyMedicineId })
      .pipe(
        map((res) => res.items.map(mapWishlistItemDto)),
        tap((items) => {
          this.itemsSig.set(items);
          this.loadedSig.set(true);
          this.errorSig.set(null);
        }),
        catchError((err) => {
          this.errorSig.set('Could not add this item to your wishlist.');
          console.error('Failed to add wishlist item', err);
          throw err;
        }),
      );
  }

  remove(itemId: string): void {
    this.api.delete<WishlistResponseDto>(`/wishlist/items/${itemId}`).subscribe({
      next: (res) => {
        const items = res.items.map(mapWishlistItemDto);
        this.itemsSig.set(items);

        const lastPage = Math.max(1, Math.ceil(items.length / this.pageSize));

        if (this.pageSig() > lastPage) {
          this.pageSig.set(lastPage);
        }
      },
      error: (err) => {
        this.errorSig.set('Could not remove this item from your wishlist.');
        console.error('Failed to remove wishlist item', err);
      },
    });
  }

  removeByMedicineId(pharmacyMedicineId: number): void {
    const item = this.itemsSig().find((i) => i.pharmacyMedicineId === pharmacyMedicineId);

    if (item) {
      this.remove(item.id);
    }
  }


  toggle(pharmacyMedicineId: number, onError?: (message: string) => void): void {
    if (this.isWishlisted(pharmacyMedicineId)) {
      this.removeByMedicineId(pharmacyMedicineId);
      return;
    }

    this.add(pharmacyMedicineId).subscribe({
      error: (err) => {
        const message =
          err?.status === 404
            ? 'This product is not available from any pharmacy right now.'
            : err?.status === 409
              ? 'This item is already in your wishlist.'
              : 'Could not add this item to your wishlist.';
        onError?.(message);
      },
    });
  }

  clear(): void {
    this.api.delete<void>('/wishlist').subscribe({
      next: () => {
        this.itemsSig.set([]);
        this.pageSig.set(1);
      },
      error: (err) => {
        this.errorSig.set('Could not clear your wishlist.');
        console.error('Failed to clear wishlist', err);
      },
    });
  }


  addToCart(item: WishlistItem, onSuccess?: () => void, onError?: (message: string) => void): void {
    this.cart.add(item.pharmacyMedicineId, 1).subscribe({
      next: () => onSuccess?.(),
      error: (err) => {
        const message =
          err?.status === 404
            ? 'This product is no longer available from any pharmacy.'
            : err?.status === 409
              ? 'Not enough stock available for this item.'
              : 'Could not add this item to your cart.';
        onError?.(message);
      },
    });
  }
}
