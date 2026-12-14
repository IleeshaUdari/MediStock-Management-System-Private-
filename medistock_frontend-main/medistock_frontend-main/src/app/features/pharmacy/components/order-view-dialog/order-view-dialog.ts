import { Component, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { OrderStatusUpdateRequestDto } from '../../../../core/models/order-api.model';
import { NEXT_STATUS_OPTIONS, ORDER_STATUS_LABELS, OrderStatus, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS, PharmacyOrderDetail} from '../../../../core/models/order.model';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar';
import { OrderManagementService } from '../../services/order-management.service';

export interface OrderViewDialogData {
  orderId: number;
}

export interface OrderViewDialogResult {
  message?: string;
}

@Component({
  selector: 'app-order-view-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    UserAvatarComponent,
  ],
  templateUrl: './order-view-dialog.html',
})
export class OrderViewDialogComponent implements OnInit {
  protected readonly statusLabels = ORDER_STATUS_LABELS;
  protected readonly paymentLabels = PAYMENT_STATUS_LABELS;
  protected readonly paymentMethodLabels = PAYMENT_METHOD_LABELS;
  protected readonly OrderStatus = OrderStatus;

  protected readonly order = signal<PharmacyOrderDetail | null>(null);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionInFlight = signal(false);

  protected readonly showRejectForm = signal(false);
  protected readonly rejectionReasonControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(500)],
  });

  private readonly orderId: number;

  constructor(
    private readonly dialogRef: MatDialogRef<OrderViewDialogComponent, OrderViewDialogResult>,
    private readonly orderManagement: OrderManagementService,
    @Inject(MAT_DIALOG_DATA) data: OrderViewDialogData,
  ) {
    this.orderId = data.orderId;
  }

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.orderManagement.getOrderDetail(this.orderId).subscribe({
      next: (order) => {
        this.order.set(order);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('Could not load this order. Please try again.');
        this.loading.set(false);
      },
    });
  }

  protected get canConfirmDirectly(): boolean {
    const order = this.order();
    return !!order && order.status === OrderStatus.PENDING && !order.prescription;
  }

  protected get canReviewPrescription(): boolean {
    const order = this.order();
    return !!order && order.status === OrderStatus.PENDING && order.prescription?.status === 'pending_review';
  }

  protected get canCancel(): boolean {
    const order = this.order();
    return !!order && (order.status === OrderStatus.PENDING || order.status === OrderStatus.CONFIRMED);
  }

  protected get nextStatusOptions() {
    const order = this.order();
    return order ? (NEXT_STATUS_OPTIONS[order.status] ?? []) : [];
  }

  advanceStatus(status: OrderStatus): void {
    this.actionInFlight.set(true);

    this.orderManagement.updateStatus(this.orderId, status as OrderStatusUpdateRequestDto['status']).subscribe({
        next: () => this.dialogRef.close({ message: `Order marked as ${ORDER_STATUS_LABELS[status]}.` }),
        error: () => {
          this.actionInFlight.set(false);
          this.loadError.set('Could not update this order. Please try again.');
        },
      });
  }

  protected paymentMethodLabel(method: string): string {
    return this.paymentMethodLabels[method] ?? method;
  }

  confirmOrder(): void {
    this.actionInFlight.set(true);

    this.orderManagement.confirmOrder(this.orderId).subscribe({
      next: () => this.dialogRef.close({ message: 'Order confirmed and the customer has been notified.' }),
      error: () => {
        this.actionInFlight.set(false);
        this.loadError.set('Could not confirm this order. Please try again.');
      },
    });
  }

  approvePrescription(): void {
    this.actionInFlight.set(true);

    this.orderManagement.reviewPrescription(this.orderId, { decision: 'approved' }).subscribe({
      next: () => this.dialogRef.close({ message: 'Prescription approved - order confirmed.' }),
      error: () => {
        this.actionInFlight.set(false);
        this.loadError.set('Could not approve this prescription. Please try again.');
      },
    });
  }

  openRejectForm(): void {
    this.showRejectForm.set(true);
  }

  cancelRejectForm(): void {
    this.showRejectForm.set(false);
    this.rejectionReasonControl.reset('');
  }

  submitRejectPrescription(): void {
    if (this.rejectionReasonControl.invalid) {
      this.rejectionReasonControl.markAsTouched();
      return;
    }

    this.actionInFlight.set(true);

    this.orderManagement
      .reviewPrescription(this.orderId, {
        decision: 'rejected',
        rejection_reason: this.rejectionReasonControl.value.trim(),
      })
      .subscribe({
        next: () =>
          this.dialogRef.close({ message: 'Prescription rejected - the order has been cancelled.' }),
        error: () => {
          this.actionInFlight.set(false);
          this.loadError.set('Could not reject this prescription. Please try again.');
        },
      });
  }

  cancelOrder(): void {
    this.actionInFlight.set(true);

    this.orderManagement.cancelOrder(this.orderId).subscribe({
      next: () => this.dialogRef.close({ message: 'Order cancelled.' }),
      error: () => {
        this.actionInFlight.set(false);
        this.loadError.set('Could not cancel this order. Please try again.');
      },
    });
  }

  downloadInvoice(): void {
    const order = this.order();

    if (order) {
      this.orderManagement.downloadInvoice(order.id, order.orderNumber);
    }
  }

  close(): void {
    this.dialogRef.close();
  }
}
