import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment.dev';
import { ApiService } from '../../../core/services/api.service';
import { OrderCancelRequestDto, OrderDetailDto, OrderListItemDto, OrderStatusUpdateRequestDto, PrescriptionReviewRequestDto} from '../../../core/models/order-api.model';
import { OrderSortKey, OrderStats, OrderStatus, PharmacyOrder, PharmacyOrderDetail } from '../../../core/models/order.model';
import { mapOrderDetailDto, mapOrderListItemDto } from './order.mapper';

@Injectable({ providedIn: 'root' })
export class OrderManagementService {
  private readonly api = inject(ApiService);
  private readonly http = inject(HttpClient);

  private readonly basePath = '/orders';

  private readonly ordersSig = signal<PharmacyOrder[]>([]);
  private readonly loadingSig = signal(false);
  private readonly errorSig = signal<{ message: string } | null>(null);

  private readonly pageSig = signal(1);

  private readonly filtersSig = signal<{ search: string; status: OrderStatus | 'all' }>({
    search: '',
    status: 'all',
  });

  private readonly sortSig = signal<{ key: OrderSortKey; direction: 'asc' | 'desc' }>({
    key: 'date',
    direction: 'desc',
  });

  readonly orders = this.ordersSig.asReadonly();
  readonly loading = this.loadingSig.asReadonly();
  readonly error = this.errorSig.asReadonly();

  readonly page = this.pageSig.asReadonly();
  readonly pageSize = 5;

  readonly filters = this.filtersSig.asReadonly();
  readonly sort = this.sortSig.asReadonly();

  readonly filteredOrders = computed(() => {
    const { search, status } = this.filtersSig();
    const { key, direction } = this.sortSig();

    let rows = [...this.ordersSig()];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (o) => o.customerName.toLowerCase().includes(q) || o.orderNumber.toLowerCase().includes(q),
      );
    }

    if (status !== 'all') {
      rows = rows.filter((o) => o.status === status);
    }

    const dir = direction === 'asc' ? 1 : -1;

    rows.sort((a, b) => {
      switch (key) {
        case 'total':
          return (a.total - b.total) * dir;
        case 'customerName':
          return a.customerName.localeCompare(b.customerName) * dir;
        case 'status':
          return a.status.localeCompare(b.status) * dir;
        case 'date':
        default:
          return (a.date.getTime() - b.date.getTime()) * dir;
      }
    });

    return rows;
  });

  readonly totalItems = computed(() => this.filteredOrders().length);

  readonly pagedOrders = computed(() => {
    const start = (this.pageSig() - 1) * this.pageSize;
    return this.filteredOrders().slice(start, start + this.pageSize);
  });

  readonly stats = computed<OrderStats>(() => {
    const orders = this.ordersSig();
    const todayKey = new Date().toDateString();

    return {
      totalOrders: orders.length,
      pendingFulfillment: orders.filter((o) => o.status === OrderStatus.PENDING).length,
      readyForPickup: orders.filter((o) => o.status === OrderStatus.READY_FOR_PICKUP).length,
      revenueToday: orders
        .filter((o) => o.date.toDateString() === todayKey)
        .reduce((sum, o) => sum + o.total, 0),
    };
  });

  refresh(): void {
    this.loadingSig.set(true);
    this.errorSig.set(null);

    this.api.get<OrderListItemDto[]>(`${this.basePath}/pharmacy/list`).subscribe({
      next: (rows) => {
        this.ordersSig.set(rows.map(mapOrderListItemDto));
        this.loadingSig.set(false);
      },
      error: (err) => {
        console.error('Failed to load pharmacy orders', err);
        this.errorSig.set({ message: 'Could not load orders. Please try again.' });
        this.loadingSig.set(false);
      },
    });
  }

  setSearch(search: string): void {
    this.filtersSig.update((f) => ({ ...f, search }));
    this.pageSig.set(1);
  }

  setStatusFilter(status: OrderStatus | 'all'): void {
    this.filtersSig.update((f) => ({ ...f, status }));
    this.pageSig.set(1);
  }

  setSort(sort: { key: OrderSortKey; direction: 'asc' | 'desc' }): void {
    this.sortSig.set(sort);
  }

  setPage(page: number): void {
    this.pageSig.set(page);
  }

  getOrderDetail(orderId: number): Observable<PharmacyOrderDetail> {
    return this.api.get<OrderDetailDto>(`${this.basePath}/${orderId}`).pipe(map(mapOrderDetailDto));
  }

  confirmOrder(orderId: number): Observable<PharmacyOrderDetail> {
    return this.api
      .patch<OrderDetailDto, Record<string, never>>(`${this.basePath}/${orderId}/confirm`, {})
      .pipe(
        map(mapOrderDetailDto),
        tap(() => this.refresh()),
      );
  }

  reviewPrescription(orderId: number, payload: PrescriptionReviewRequestDto): Observable<PharmacyOrderDetail> {
    return this.api
      .patch<OrderDetailDto, PrescriptionReviewRequestDto>(
        `${this.basePath}/${orderId}/prescription-review`,
        payload,
      )
      .pipe(
        map(mapOrderDetailDto),
        tap(() => this.refresh()),
      );
  }

  cancelOrder(orderId: number, reason?: string): Observable<PharmacyOrderDetail> {
    const payload: OrderCancelRequestDto = { reason: reason ?? null };

    return this.api
      .patch<OrderDetailDto, OrderCancelRequestDto>(`${this.basePath}/${orderId}/cancel`, payload)
      .pipe(
        map(mapOrderDetailDto),
        tap(() => this.refresh()),
      );
  }

  updateStatus(orderId: number, status: OrderStatusUpdateRequestDto['status']): Observable<PharmacyOrderDetail> {
    return this.api.patch<OrderDetailDto, OrderStatusUpdateRequestDto>(`${this.basePath}/${orderId}/status`, {
        status,
      })
      .pipe(
        map(mapOrderDetailDto),
        tap(() => this.refresh()),
      );
  }

  downloadInvoice(orderId: number, orderNumber: string): void {
    this.http
      .get(`${environment.apiBaseUrl}${this.basePath}/${orderId}/invoice`, {
        responseType: 'blob',
        withCredentials: true,
      })
      .pipe(
        catchError((err) => {
          console.error('Failed to download invoice', err);
          this.errorSig.set({ message: 'Could not download the invoice for this order.' });
          return throwError(() => err);
        }),
      )
      .subscribe((blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = `${orderNumber}-invoice.pdf`;
        link.click();

        window.URL.revokeObjectURL(url);
      });
  }
}
