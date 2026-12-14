import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { InventoryService } from '../../services/inventory.service';
import { INVENTORY_STATUS_LABELS, InventoryCategory, InventoryItem, InventorySortKey, InventoryStatus } from '../../../../core/models/inventory.model';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-inventory-management',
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
    MatSnackBarModule,
    PaginationComponent,
  ],
  templateUrl: './inventory-management.html',
  styleUrl: './inventory-management.scss',
})


export class InventoryManagementComponent implements OnInit {
  protected readonly statusLabels = INVENTORY_STATUS_LABELS;
  protected readonly InventoryStatus = InventoryStatus;

  protected readonly categoryOptions: { value: InventoryCategory | 'all'; label: string }[] = [
    { value: 'all', label: 'All Categories' },
    ...Object.values(InventoryCategory).map((c) => ({ value: c, label: c })),
  ];

  protected readonly statusOptions: { value: InventoryStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'Stock Status' },
    { value: InventoryStatus.IN_STOCK, label: 'In Stock' },
    { value: InventoryStatus.LOW_STOCK, label: 'Low Stock' },
    { value: InventoryStatus.OUT_OF_STOCK, label: 'Out of Stock' },
    { value: InventoryStatus.EXPIRED, label: 'Expired' },
  ];

  protected readonly sortOptions: { value: InventorySortKey; label: string }[] = [
    { value: 'expiryDate', label: 'Expiry Date' },
    { value: 'name', label: 'Medicine Name' },
    { value: 'quantity', label: 'Quantity' },
    { value: 'unitPrice', label: 'Unit Price' },
    { value: 'status', label: 'Status' },
  ];

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly categoryControl = new FormControl<InventoryCategory | 'all'>('all', {
    nonNullable: true,
  });
  protected readonly statusControl = new FormControl<InventoryStatus | 'all'>('all', {
    nonNullable: true,
  });
  protected readonly sortControl = new FormControl<InventorySortKey>('expiryDate', {
    nonNullable: true,
  });
  protected readonly sortDirectionControl = new FormControl<'asc' | 'desc'>('asc', {
    nonNullable: true,
  });

  protected readonly showFilters = signal(true);

  constructor(
    protected readonly inventory: InventoryService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.inventory.refresh();

    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((value) => this.inventory.setSearch(value.trim()));

    this.categoryControl.valueChanges.subscribe((value) => this.inventory.setCategoryFilter(value));

    this.statusControl.valueChanges.subscribe((value) => this.inventory.setStatusFilter(value));

    this.sortControl.valueChanges.subscribe((key) =>
      this.inventory.setSort({ key, direction: this.sortDirectionControl.value }),
    );

    this.sortDirectionControl.valueChanges.subscribe((direction) =>
      this.inventory.setSort({ key: this.sortControl.value, direction }),
    );
  }

  trackById(_: number, item: InventoryItem): number {
    return item.id;
  }

  toggleFilters(): void {
    this.showFilters.update((open) => !open);
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.categoryControl.setValue('all');
    this.statusControl.setValue('all');
    this.inventory.clearFilters();
  }

  toggleSortDirection(): void {
    this.sortDirectionControl.setValue(this.sortDirectionControl.value === 'asc' ? 'desc' : 'asc');
  }

  exportInventory(): void {
    this.snackBar.open('Exporting inventory…', 'Dismiss', { duration: 2500 });
  }

  openAddInventory(): void {
    this.router.navigate(['/pharmacy/inventory/add-product']);
  }

  viewItem(item: InventoryItem): void {
    this.snackBar.open(`Viewing ${item.medicineName}`, 'Dismiss', { duration: 2000 });
  }

  editItem(item: InventoryItem): void {
    this.snackBar.open(`Editing ${item.medicineName}`, 'Dismiss', { duration: 2000 });
  }

  confirmDelete(item: InventoryItem): void {
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        data: {
          title: 'Delete this medicine?',
          message: `${item.medicineName} (${item.sku}) will be removed from inventory. This action can't be undone.`,
          confirmLabel: 'Delete',
          danger: true,
        },
      },
    );

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.inventory.deleteItem(item.id).subscribe({
        next: () => {
          this.snackBar.open(`${item.medicineName} deleted`, 'Dismiss', { duration: 2500 });
        },
        error: () => {
          this.snackBar.open('Failed to delete item', 'Dismiss', { duration: 2500 });
        },
      });
    });
  }
}
