import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { OrderManagementService } from '../../services/order-management.service';
import {
  ORDER_STATUS_LABELS,
  OrderStatus,
  PAYMENT_STATUS_LABELS,
  PharmacyOrder,
} from '../../../../core/models/order.model';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../../shared/components/confirm-dialog/confirm-dialog';
import {
  OrderViewDialogComponent,
  OrderViewDialogData,
  OrderViewDialogResult,
} from '../../components/order-view-dialog/order-view-dialog';

@Component({
  selector: 'app-order-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    PaginationComponent,
    UserAvatarComponent,
  ],
  templateUrl: './order-management.html',
  styleUrl: './order-management.scss',
})
export class OrderManagementComponent implements OnInit {
  protected readonly statusLabels = ORDER_STATUS_LABELS;
  protected readonly paymentLabels = PAYMENT_STATUS_LABELS;
  protected readonly OrderStatus = OrderStatus;

  protected readonly statusOptions: { value: OrderStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'All Statuses' },
    { value: OrderStatus.PENDING, label: ORDER_STATUS_LABELS[OrderStatus.PENDING] },
    { value: OrderStatus.CONFIRMED, label: ORDER_STATUS_LABELS[OrderStatus.CONFIRMED] },
    { value: OrderStatus.PROCESSING, label: ORDER_STATUS_LABELS[OrderStatus.PROCESSING] },
    {
      value: OrderStatus.READY_FOR_PICKUP,
      label: ORDER_STATUS_LABELS[OrderStatus.READY_FOR_PICKUP],
    },
    {
      value: OrderStatus.OUT_FOR_DELIVERY,
      label: ORDER_STATUS_LABELS[OrderStatus.OUT_FOR_DELIVERY],
    },
    { value: OrderStatus.DELIVERED, label: ORDER_STATUS_LABELS[OrderStatus.DELIVERED] },
    { value: OrderStatus.COMPLETED, label: ORDER_STATUS_LABELS[OrderStatus.COMPLETED] },
    { value: OrderStatus.CANCELLED, label: ORDER_STATUS_LABELS[OrderStatus.CANCELLED] },
  ];

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly statusControl = new FormControl<OrderStatus | 'all'>('all', {
    nonNullable: true,
  });

  constructor(
    protected readonly orderManagement: OrderManagementService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.orderManagement.refresh();

    this.searchControl.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe((value) => this.orderManagement.setSearch(value.trim()));

    this.statusControl.valueChanges.subscribe((value) =>
      this.orderManagement.setStatusFilter(value),
    );
  }

  trackById(_: number, order: PharmacyOrder): number {
    return order.id;
  }

  statusBadgeClass(status: OrderStatus): string {
    switch (status) {
      case OrderStatus.PENDING:
      case OrderStatus.PENDING_PAYMENT:
        return 'bg-gray-100 text-gray-600';
      case OrderStatus.PROCESSING:
        return 'bg-blue-50 text-blue-700';
      case OrderStatus.CONFIRMED:
        return 'bg-sky-50 text-sky-700';
      case OrderStatus.READY_FOR_PICKUP:
        return 'bg-amber-50 text-amber-600';
      case OrderStatus.OUT_FOR_DELIVERY:
        return 'bg-indigo-50 text-indigo-700';
      case OrderStatus.DELIVERED:
      case OrderStatus.COMPLETED:
        return 'bg-emerald-50 text-emerald-700';
      case OrderStatus.CANCELLED:
      case OrderStatus.RETURNED:
        return 'bg-red-50 text-red-600';
      case OrderStatus.REFUNDED:
        return 'bg-purple-50 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  }

  canCancel(order: PharmacyOrder): boolean {
    return order.status === OrderStatus.PENDING || order.status === OrderStatus.CONFIRMED;
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.statusControl.setValue('all');
  }

  onExport(): void {
    console.log('Export orders clicked');
  }

  onNewEntry(): void {
    console.log('New order entry clicked');
  }

  onPageChange(page: number): void {
    this.orderManagement.setPage(page);
  }

  viewOrder(order: PharmacyOrder): void {
    const ref = this.dialog.open<
      OrderViewDialogComponent,
      OrderViewDialogData,
      OrderViewDialogResult
    >(OrderViewDialogComponent, { data: { orderId: order.id }, autoFocus: false, width: '560px' });

    ref.afterClosed().subscribe((result) => {
      if (result?.message) {
        this.snackBar.open(result.message, 'Dismiss', { duration: 4000 });
      }
    });
  }

  confirmCancel(order: PharmacyOrder): void {
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        data: {
          title: 'Cancel this order?',
          message: `Order ${order.orderNumber} for ${order.customerName} will be cancelled and any reserved stock released. This action can't be undone.`,
          confirmLabel: 'Cancel Order',
          danger: true,
        },
      },
    );

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.orderManagement.cancelOrder(order.id).subscribe({
        next: () => this.snackBar.open('Order cancelled.', 'Dismiss', { duration: 3000 }),
        error: () =>
          this.snackBar.open('Could not cancel this order. Please try again.', 'Dismiss', {
            duration: 4000,
          }),
      });
    });
  }
}
