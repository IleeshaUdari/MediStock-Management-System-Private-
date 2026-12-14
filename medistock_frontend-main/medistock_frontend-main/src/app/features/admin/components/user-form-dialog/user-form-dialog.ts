import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { UserManagementService } from '../../../admin/service/user-management.service';
import { CreateUserPayload, ManagedUser, UpdateUserPayload, USER_ROLE_LABELS, USER_STATUS_LABELS, UserAccountStatus, UserRoleId } from '../../../../core/models/user.model';
import { AppError } from '../../../../core/models/api-error.model';

export interface UserFormDialogData {
  mode: 'create' | 'edit';
  user?: ManagedUser;
}

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-user-form-dialog',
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
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  templateUrl: './user-form-dialog.html',
})
export class UserFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<UserFormDialogComponent>);
  private readonly userManagement = inject(UserManagementService);

  protected readonly data = inject<UserFormDialogData>(MAT_DIALOG_DATA);

  protected readonly roleOptions = [
    { id: UserRoleId.CUSTOMER, label: USER_ROLE_LABELS[UserRoleId.CUSTOMER] },
    { id: UserRoleId.PHARMACY_OWNER, label: USER_ROLE_LABELS[UserRoleId.PHARMACY_OWNER] },
    { id: UserRoleId.ADMIN, label: USER_ROLE_LABELS[UserRoleId.ADMIN] },
  ];

  protected readonly statusOptions = (
    [
      UserAccountStatus.ACTIVE,
      UserAccountStatus.INACTIVE,
      UserAccountStatus.SUSPENDED,
      UserAccountStatus.PENDING,
    ] as const
  )
    .filter((status) => status in USER_STATUS_LABELS)
    .map((status) => ({ id: status, label: USER_STATUS_LABELS[status] }));

  protected readonly statusLabels = USER_STATUS_LABELS;

  protected readonly saving = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly isEdit = this.data.mode === 'edit';

  protected readonly currentStatus = signal<UserAccountStatus | null>(
    this.data.user?.status ?? null,
  );
  protected readonly statusSaving = signal(false);
  protected readonly statusError = signal<string | null>(null);

  readonly form = this.fb.group(
    {
      firstName: [this.data.user?.firstName ?? '', [Validators.required, Validators.minLength(3)]],
      lastName: [this.data.user?.lastName ?? '', [Validators.required, Validators.minLength(3)]],
      email: [this.data.user?.email ?? '', [Validators.required, Validators.email]],
      phone: [this.data.user?.phone ?? '', [Validators.required]],
      nicNumber: [this.data.user?.nicNumber ?? '', [Validators.required]],
      dateOfBirth: [
        this.data.user?.dateOfBirth ? new Date(this.data.user.dateOfBirth) : null,
        [Validators.required],
      ],
      roleId: [this.data.user?.roleId ?? null, [Validators.required]],
      password: ['', this.isEdit ? [] : [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', this.isEdit ? [] : [Validators.required]],
    },
    { validators: this.isEdit ? [] : [passwordsMatchValidator] },
  );

  readonly maxDob = new Date();

  protected readonly currentStatusIsUnmanaged = !!this.currentStatus() && !this.statusOptions.some((option) => option.id === this.currentStatus());

  onStatusChange(status: UserAccountStatus): void {
    if (!this.data.user || status === this.currentStatus()) {
      return;
    }

    const previous = this.currentStatus();

    this.statusSaving.set(true);
    this.statusError.set(null);

    this.userManagement.updateStatus(this.data.user.id, { status }).subscribe({
      next: (user) => {
        this.currentStatus.set(user.status);
        this.statusSaving.set(false);
      },

      error: (err: AppError) => {
        this.currentStatus.set(previous);
        this.statusError.set(err.message || 'Could not update the status.');
        this.statusSaving.set(false);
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
    const dateOfBirth = raw.dateOfBirth ? this.toIsoDate(raw.dateOfBirth) : '';

    if (this.data.mode === 'create') {
      const payload: CreateUserPayload = {
        firstName: raw.firstName!,
        lastName: raw.lastName!,
        email: raw.email!,
        phone: raw.phone!,
        nicNumber: raw.nicNumber!,
        dateOfBirth,
        password: raw.password!,
        roleId: raw.roleId!,
      };

      this.userManagement.createUser(payload).subscribe({
        next: (user) => this.dialogRef.close({ action: 'created', user }),
        error: (err: AppError) => this.handleError(err),
      });
      return;
    }

    const original = this.data.user!;
    const payload: UpdateUserPayload = {};

    if (raw.firstName !== original.firstName) payload.firstName = raw.firstName!;
    if (raw.lastName !== original.lastName) payload.lastName = raw.lastName!;
    if (raw.email !== original.email) payload.email = raw.email!;
    if (raw.phone !== original.phone) payload.phone = raw.phone!;
    if (raw.nicNumber !== original.nicNumber) payload.nicNumber = raw.nicNumber!;
    if (dateOfBirth && dateOfBirth !== original.dateOfBirth) payload.dateOfBirth = dateOfBirth;
    if (raw.roleId !== original.roleId) payload.roleId = raw.roleId!;

    this.userManagement.updateUser(original.id, payload).subscribe({
      next: (user) => this.dialogRef.close({ action: 'updated', user }),
      error: (err: AppError) => this.handleError(err),
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  private handleError(err: AppError): void {
    this.saving.set(false);

    if (err.fieldErrors) {
      const fieldMap: Record<string, string> = {
        email: 'email',
        phone: 'phone',
        first_name: 'firstName',
        last_name: 'lastName',
        nic_number: 'nicNumber',
        date_of_birth: 'dateOfBirth',
        password: 'password',
      };

      for (const [backendField, messages] of Object.entries(err.fieldErrors)) {
        const controlName = fieldMap[backendField];
        const control = controlName ? this.form.get(controlName) : null;
        if (control) {
          control.setErrors({ server: messages[0] });
          control.markAsTouched();
        }
      }
    }

    this.serverError.set(err.message);
  }

  private toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
