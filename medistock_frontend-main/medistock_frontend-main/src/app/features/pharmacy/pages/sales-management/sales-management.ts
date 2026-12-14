import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { PaginationComponent } from '../../../../shared/components/pagination/pagination';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';

import { SALES_STATS, REVENUE_TREND, TOP_CATEGORIES, SALE_TRANSACTIONS, SaleTransaction } from '../../../../core/models/sales-management.model';
import { SaleViewDialogComponent, SaleViewDialogData } from '../../components/sales-view-dialog/sale-view-dialog';

type RevenuePeriod = 'day' | 'week' | 'month';

@Component({
  selector: 'app-sales-management',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    MatDialogModule,
    PaginationComponent,
  ],
  templateUrl: './sales-management.html',
  styleUrl: './sales-management.scss',
})
export class SalesManagementComponent {
  protected readonly stats = SALES_STATS;
  protected readonly categories = TOP_CATEGORIES;

  protected readonly revenuePeriod = signal<RevenuePeriod>('week');
  protected readonly revenueData = signal(REVENUE_TREND);

  protected readonly maxRevenue = computed(() =>
    Math.max(...this.revenueData().map((point) => point.value)),
  );

  protected readonly activeDayIndex = 3;

  protected readonly transactions = signal<SaleTransaction[]>(SALE_TRANSACTIONS);

  protected readonly page = signal(1);
  protected readonly pageSize = 4;

  protected readonly pagedTransactions = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.transactions().slice(start, start + this.pageSize);
  });

  constructor(private readonly dialog: MatDialog) {}

  setRevenuePeriod(period: RevenuePeriod): void {
    this.revenuePeriod.set(period);
  }

  trackByItemId(_: number, transaction: SaleTransaction): string {
    return transaction.itemId + transaction.orderId;
  }

  onPageChange(page: number): void {
    this.page.set(page);
  }

  viewTransaction(transaction: SaleTransaction): void {
    this.dialog.open<SaleViewDialogComponent, SaleViewDialogData>(SaleViewDialogComponent, {
      data: { transaction },
      autoFocus: false,
    });
  }

  deleteTransaction(transaction: SaleTransaction): void {
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        data: {
          title: 'Delete this transaction?',
          message: `${transaction.orderId} for ${transaction.customerName} will be removed. This action can't be undone.`,
          confirmLabel: 'Delete',
          danger: true,
        },
      },
    );

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.transactions.update((list) =>
        list.filter((item) => item !== transaction),
      );
    });
  }
}
