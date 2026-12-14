import { Component, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PharmacyManagementService } from '../../service/pharmacy-management.service';
import { ManagedPharmacy, PHARMACY_STATUS_LABELS, PharmacyStatus } from '../../../../core/models/pharmacy.model';
import { AppError } from '../../../../core/models/api-error.model';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar';

export interface PharmacyViewDialogData {
  pharmacyId: number;
}

@Component({
  selector: 'app-pharmacy-view-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    UserAvatarComponent,
  ],
  templateUrl: './pharmacy-view-dialog.html',
})

export class PharmacyViewDialogComponent implements OnInit {

  protected readonly pharmacy = signal<ManagedPharmacy | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<AppError | null>(null);

  protected readonly statusLabels = PHARMACY_STATUS_LABELS;
  protected readonly PharmacyStatus = PharmacyStatus;

  protected readonly statusSaving = signal(false);
  protected readonly statusError = signal<string | null>(null);

  constructor(private readonly dialogRef: MatDialogRef<PharmacyViewDialogComponent>, private readonly pharmacyManagement: PharmacyManagementService, @Inject(MAT_DIALOG_DATA) private readonly data: PharmacyViewDialogData,) {}

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.loading.set(true);

    this.pharmacyManagement.getById(this.data.pharmacyId).subscribe({
      next: (pharmacy) => {
        this.pharmacy.set(pharmacy);
        this.loading.set(false);
      },

      error: (err: AppError) => {
        this.error.set(err);
        this.loading.set(false);
      },
    });
  }

  protected get availableActions(): { status: PharmacyStatus; label: string; icon: string }[] {
    const current = this.pharmacy()?.status;

    switch (current) {
      case PharmacyStatus.PENDING:
        return [
          { status: PharmacyStatus.APPROVED, label: 'Verify Pharmacy', icon: 'verified' },
          { status: PharmacyStatus.REJECTED, label: 'Reject', icon: 'block' },
        ];

      case PharmacyStatus.APPROVED:
        return [{ status: PharmacyStatus.SUSPENDED, label: 'Suspend', icon: 'pause_circle' }];

      case PharmacyStatus.SUSPENDED:
      case PharmacyStatus.REJECTED:
        return [{ status: PharmacyStatus.APPROVED, label: 'Verify Pharmacy', icon: 'verified' }];

      default:
        return [];
    }
  }

  changeStatus(status: PharmacyStatus): void {
    if (!this.pharmacy()) {
      return;
    }

    this.statusSaving.set(true);
    this.statusError.set(null);

    this.pharmacyManagement.updateStatus(this.pharmacy()!.id, { status }).subscribe({
      next: (updated) => {
        this.pharmacy.set(updated);
        this.statusSaving.set(false);
      },

      error: (err: AppError) => {
        this.statusError.set(err.message || 'Could not update the pharmacy status.');
        this.statusSaving.set(false);
      },
    });
  }

  editFromView(): void {
    this.dialogRef.close({ action: 'edit', pharmacyId: this.data.pharmacyId });
  }

  close(): void {
    this.dialogRef.close();
  }
}
