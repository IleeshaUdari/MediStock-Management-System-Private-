
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { PharmacyManagementService } from '../../service/pharmacy-management.service';
import { UserApiService } from '../../service/user-api.service';
import { CreatePharmacyPayload, ManagedPharmacy, UpdatePharmacyPayload } from '../../../../core/models/pharmacy.model';
import { UserRoleId } from '../../../../core/models/user.model';
import { UserResponseDto } from '../../../../core/models/user-api.model';
import { AppError } from '../../../../core/models/api-error.model';

export interface PharmacyFormDialogData {
  mode: 'create' | 'edit';
  pharmacy?: ManagedPharmacy;
}

@Component({
  selector: 'app-pharmacy-form-dialog',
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
    MatCheckboxModule,
  ],
  templateUrl: './pharmacy-form-dialog.html',
})

export class PharmacyFormDialogComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<PharmacyFormDialogComponent>);
  private readonly pharmacyManagement = inject(PharmacyManagementService);
  private readonly userApi = inject(UserApiService);

  protected readonly data = inject<PharmacyFormDialogData>(MAT_DIALOG_DATA);
  protected readonly isEdit = this.data.mode === 'edit';

  protected readonly saving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly ownersLoading = signal(false);
  protected readonly owners = signal<UserResponseDto[]>([]);

  readonly form = this.fb.group({

    ownerUserId: [
      this.data.pharmacy?.ownerUserId ?? null,
      this.isEdit ? [] : [Validators.required],
    ],

    pharmacyName: [this.data.pharmacy?.pharmacyName ?? '', [Validators.required, Validators.minLength(2)]],
    pharmacyRegistrationNo: [
      this.data.pharmacy?.pharmacyRegistrationNo ?? '',
      [Validators.required],
    ],

    nmraLicenseNumber: [this.data.pharmacy?.nmraLicenseNumber ?? '', [Validators.required]],
    businessEmail: [this.data.pharmacy?.businessEmail ?? '', [Validators.required, Validators.email]],
    businessPhone: [this.data.pharmacy?.businessPhone ?? '', [Validators.required]],
    description: [this.data.pharmacy?.description ?? ''],
    open24Hours: [this.data.pharmacy?.open24Hours ?? false],
    deliveryAvailable: [this.data.pharmacy?.deliveryAvailable ?? false],
    additionalAddressLine1: [this.data.pharmacy?.additionalAddressLine1 ?? ''],
    additionalAddressLine2: [this.data.pharmacy?.additionalAddressLine2 ?? ''],
    additionalCity: [this.data.pharmacy?.additionalCity ?? ''],
    additionalDistrict: [this.data.pharmacy?.additionalDistrict ?? ''],
    additionalPostalCode: [this.data.pharmacy?.additionalPostalCode ?? ''],
  });

  ngOnInit(): void {
    if (this.isEdit) {
      return;
    }

    this.ownersLoading.set(true);

    this.userApi
      .list({ offset: 0, limit: 100, role_id: UserRoleId.PHARMACY_OWNER })
      .subscribe({
        next: (res) => {
          this.owners.set(res.data);
          this.ownersLoading.set(false);
        },
        error: () => {
          this.ownersLoading.set(false);
        },
      });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.serverError.set(null);

    const raw = this.form.getRawValue();

    const shared = {
      pharmacyName: raw.pharmacyName!,
      pharmacyRegistrationNo: raw.pharmacyRegistrationNo!,
      nmraLicenseNumber: raw.nmraLicenseNumber!,
      businessEmail: raw.businessEmail!,
      businessPhone: raw.businessPhone!,
      description: raw.description || undefined,
      open24Hours: !!raw.open24Hours,
      deliveryAvailable: !!raw.deliveryAvailable,
      additionalAddressLine1: raw.additionalAddressLine1 || undefined,
      additionalAddressLine2: raw.additionalAddressLine2 || undefined,
      additionalCity: raw.additionalCity || undefined,
      additionalDistrict: raw.additionalDistrict || undefined,
      additionalPostalCode: raw.additionalPostalCode || undefined,
    };

    if (this.data.mode === 'create') {
      const payload: CreatePharmacyPayload = {
        ownerUserId: raw.ownerUserId!,
        ...shared,
      };

      this.pharmacyManagement.createPharmacy(payload).subscribe({
        next: (pharmacy) => this.dialogRef.close({ action: 'created', pharmacy }),
        error: (err: AppError) => this.handleError(err),
      });
      return;
    }

    const payload: UpdatePharmacyPayload = { ...shared };

    this.pharmacyManagement.updatePharmacy(this.data.pharmacy!.id, payload).subscribe({
      next: (pharmacy) => this.dialogRef.close({ action: 'updated', pharmacy }),
      error: (err: AppError) => this.handleError(err),
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  private handleError(err: AppError): void {
    this.saving.set(false);
    this.serverError.set(err.message);
  }
}
