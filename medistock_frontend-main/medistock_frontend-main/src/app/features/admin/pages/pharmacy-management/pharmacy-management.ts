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
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { PharmacyManagementService } from '../../service/pharmacy-management.service';
import { ManagedPharmacy, PHARMACY_STATUS_LABELS, PharmacySortKey, PharmacyStatus } from '../../../../core/models/pharmacy.model';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { UserStatCardComponent } from '../../components/user-stat-card/user-stat-card';
import { PharmacyFormDialogComponent, PharmacyFormDialogData } from '../../components/pharmacy-form-dialog/pharmacy-form-dialog';
import { PharmacyViewDialogComponent, PharmacyViewDialogData } from '../../components/pharmacy-view-dialog/pharmacy-view-dialog';

@Component({
  selector: 'app-pharmacy-management',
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
    UserStatCardComponent,
  ],
  templateUrl: './pharmacy-management.html',
})
export class PharmacyManagementComponent implements OnInit {

  protected readonly statusLabels = PHARMACY_STATUS_LABELS;
  protected readonly PharmacyStatus = PharmacyStatus;

  protected readonly statusOptions: { value: PharmacyStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'All Statuses' },
    { value: PharmacyStatus.PENDING, label: 'Pending Verification' },
    { value: PharmacyStatus.APPROVED, label: 'Verified' },
    { value: PharmacyStatus.REJECTED, label: 'Rejected' },
    { value: PharmacyStatus.SUSPENDED, label: 'Suspended' },
  ];

  protected readonly sortOptions: { value: PharmacySortKey; label: string }[] = [
    { value: 'created_at', label: 'Reg. Date' },
    { value: 'pharmacy_name', label: 'Pharmacy Name' },
    { value: 'status', label: 'Status' },
  ];

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly statusControl = new FormControl<PharmacyStatus | 'all'>('all', {
    nonNullable: true,
  });
  protected readonly sortControl = new FormControl<PharmacySortKey>('created_at', {
    nonNullable: true,
  });

  protected readonly actionError = signal<string | null>(null);

  constructor(
    protected readonly pharmacyManagement: PharmacyManagementService,
    private readonly dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.pharmacyManagement.refresh();

    this.searchControl.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe((value) => this.pharmacyManagement.setSearch(value.trim()));

    this.statusControl.valueChanges.subscribe((value) =>
      this.pharmacyManagement.setStatusFilter(value),
    );

    this.sortControl.valueChanges.subscribe((value) =>
      this.pharmacyManagement.setSort({ key: value, direction: 'desc' }),
    );
  }

  trackById(_: number, pharmacy: ManagedPharmacy): number {
    return pharmacy.id;
  }

  protected get pharmacies(): ManagedPharmacy[] {
    return this.pharmacyManagement.sortedPharmacies();
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.statusControl.setValue('all');
  }

  openAddPharmacy(): void {
    const ref = this.dialog.open<PharmacyFormDialogComponent, PharmacyFormDialogData>(
      PharmacyFormDialogComponent,
      { data: { mode: 'create' }, autoFocus: false },
    );

    ref.afterClosed().subscribe();
  }

  openView(pharmacy: ManagedPharmacy): void {
    const ref = this.dialog.open<PharmacyViewDialogComponent, PharmacyViewDialogData>(
      PharmacyViewDialogComponent,
      { data: { pharmacyId: pharmacy.id }, autoFocus: false },
    );

    ref.afterClosed().subscribe((result) => {
      if (result?.action === 'edit') {
        this.openEdit(pharmacy);
      }
    });
  }

  openEdit(pharmacy: ManagedPharmacy): void {
    const ref = this.dialog.open<PharmacyFormDialogComponent, PharmacyFormDialogData>(
      PharmacyFormDialogComponent,
      { data: { mode: 'edit', pharmacy }, autoFocus: false },
    );

    ref.afterClosed().subscribe();
  }

  verify(pharmacy: ManagedPharmacy): void {
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        data: {
          title: 'Verify this pharmacy?',
          message: `${pharmacy.pharmacyName} will become visible to customers on MediStock, and the owner will receive an email confirming they're live.`,
          confirmLabel: 'Verify',
        },
      },
    );

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.actionError.set(null);

      this.pharmacyManagement
        .updateStatus(pharmacy.id, { status: PharmacyStatus.APPROVED })
        .subscribe({
          error: (err) => this.actionError.set(err?.message ?? 'Failed to verify pharmacy'),
        });
    });
  }

  confirmDelete(pharmacy: ManagedPharmacy): void {
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        data: {
          title: 'Delete this pharmacy?',
          message: `${pharmacy.pharmacyName} and all of its data will be removed. This action can't be undone from here.`,
          confirmLabel: 'Delete',
          danger: true,
        },
      },
    );

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.actionError.set(null);

      this.pharmacyManagement.deletePharmacy(pharmacy.id).subscribe({
        next: () => this.pharmacyManagement.refresh(),
        error: (err) => this.actionError.set(err?.message ?? 'Failed to delete pharmacy'),
      });
    });
  }

  dismissActionError(): void {
    this.actionError.set(null);
  }
}
