import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';
import { CartItem, CartResponseDto, OrderSummary, mapCartItemDto } from '../../../core/models/cart.model';

const DELIVERY_FEE = 25;
const TAX_RATE = 0.085;

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly api = inject(ApiService);

  private readonly itemsSig = signal<CartItem[]>([]);
  private readonly pageSig = signal(1);
  private readonly notesSig = signal('');
  private readonly loadingSig = signal(false);
  private readonly loadedSig = signal(false);
  private readonly errorSig = signal<string | null>(null);
  private readonly mutatingSig = signal<Set<string>>(new Set());

  readonly pageSize = 5;

  readonly items = this.itemsSig.asReadonly();
  readonly page = this.pageSig.asReadonly();
  readonly notes = this.notesSig.asReadonly();
  readonly loading = this.loadingSig.asReadonly();
  readonly loaded = this.loadedSig.asReadonly();
  readonly error = this.errorSig.asReadonly();

  readonly pagedItems = computed(() => {
    const start = (this.pageSig() - 1) * this.pageSize;
    return this.itemsSig().slice(start, start + this.pageSize);
  });

  readonly itemCount = computed(() =>
    this.itemsSig().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly subtotal = computed(() =>
    this.itemsSig().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  );

  readonly deliveryFee = computed(() => (this.itemsSig().length === 0 ? 0 : DELIVERY_FEE));

  readonly estimatedTax = computed(() => this.subtotal() * TAX_RATE);

  readonly total = computed(() => this.subtotal() + this.deliveryFee() + this.estimatedTax());

  readonly summary = computed<OrderSummary>(() => ({
    itemCount: this.itemCount(),
    subtotal: this.subtotal(),
    deliveryFee: this.deliveryFee(),
    estimatedTax: this.estimatedTax(),
    total: this.total(),
  }));

  readonly cartedMedicineIds = computed(
    () => new Set(this.itemsSig().map((item) => item.pharmacyMedicineId)),
  );

  setPage(page: number): void {
    this.pageSig.set(page);
  }

  setNotes(notes: string): void {
    this.notesSig.set(notes);
  }

  lineSubtotal(item: CartItem): number {
    return item.unitPrice * item.quantity;
  }

  isMutating(itemId: string): boolean {
    return this.mutatingSig().has(itemId);
  }

  isCarted(pharmacyMedicineId: number): boolean {
    return this.cartedMedicineIds().has(pharmacyMedicineId);
  }

  ensureLoaded(): void {
    if (this.loadedSig() || this.loadingSig()) {
      return;
    }

    this.refresh().subscribe();
  }

  refresh(): Observable<CartItem[]> {
    this.loadingSig.set(true);
    this.errorSig.set(null);

    return this.api.get<CartResponseDto>('/cart').pipe(
      map((res) => res.items.map(mapCartItemDto)),
      tap((items) => {
        this.itemsSig.set(items);
        this.loadedSig.set(true);
        this.loadingSig.set(false);
      }),
      catchError((err) => {
        this.loadingSig.set(false);
        this.errorSig.set('Could not load your cart. Please try again.');
        console.error('Failed to load cart', err);
        return of([]);
      }),
    );
  }

  add(pharmacyMedicineId: number, quantity = 1): Observable<CartItem[]> {
    return this.api
      .post<CartResponseDto>('/cart/items', {
        pharmacy_medicine_id: pharmacyMedicineId,
        quantity,
      })
      .pipe(
        map((res) => res.items.map(mapCartItemDto)),
        tap((items) => {
          this.itemsSig.set(items);
          this.loadedSig.set(true);
          this.errorSig.set(null);
        }),
        catchError((err) => {
          this.errorSig.set('Could not add this item to your cart.');
          console.error('Failed to add cart item', err);
          throw err;
        }),
      );
  }

  private setQuantityRemote(itemId: string, quantity: number): void {
    this.mutatingSig.update((set) => new Set(set).add(itemId));

    this.api
      .patch<CartResponseDto>(`/cart/items/${itemId}`, { quantity })
      .pipe(
        map((res) => res.items.map(mapCartItemDto)),
        catchError((err) => {
          this.errorSig.set('Could not update the quantity for this item.');
          console.error('Failed to update cart item quantity', err);
          return of(null);
        }),
      )
      .subscribe((items) => {
        this.mutatingSig.update((set) => {
          const next = new Set(set);
          next.delete(itemId);
          return next;
        });

        if (items) {
          this.itemsSig.set(items);
          this.errorSig.set(null);
        }
      });
  }

  increment(itemId: string): void {
    const item = this.itemsSig().find((i) => i.id === itemId);

    if (!item) {
      return;
    }

    this.setQuantityRemote(itemId, item.quantity + 1);
  }

  decrement(itemId: string): void {
    const item = this.itemsSig().find((i) => i.id === itemId);

    if (!item || item.quantity <= 1) {
      return;
    }

    this.setQuantityRemote(itemId, item.quantity - 1);
  }

  setQuantity(itemId: string, quantity: number): void {
    const safeQuantity = Math.max(1, Math.floor(quantity) || 1);
    this.setQuantityRemote(itemId, safeQuantity);
  }

  remove(itemId: string): void {
    this.mutatingSig.update((set) => new Set(set).add(itemId));

    this.api.delete<CartResponseDto>(`/cart/items/${itemId}`).subscribe({
      next: (res) => {
        const items = res.items.map(mapCartItemDto);
        this.itemsSig.set(items);
        this.errorSig.set(null);

        this.mutatingSig.update((set) => {
          const next = new Set(set);
          next.delete(itemId);
          return next;
        });

        const lastPage = Math.max(1, Math.ceil(items.length / this.pageSize));

        if (this.pageSig() > lastPage) {
          this.pageSig.set(lastPage);
        }
      },
      error: (err) => {
        this.errorSig.set('Could not remove this item from your cart.');
        console.error('Failed to remove cart item', err);

        this.mutatingSig.update((set) => {
          const next = new Set(set);
          next.delete(itemId);
          return next;
        });
      },
    });
  }

  clear(): void {
    this.api.delete<void>('/cart').subscribe({
      next: () => {
        this.itemsSig.set([]);
        this.pageSig.set(1);
        this.errorSig.set(null);
      },
      error: (err) => {
        this.errorSig.set('Could not clear your cart.');
        console.error('Failed to clear cart', err);
      },
    });
  }
}
