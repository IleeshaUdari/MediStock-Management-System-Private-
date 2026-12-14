import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { toAppError } from '../../../../core/models/api-error.model';
import { AuthService } from '../../../../features/auth/services/auth-service';
import { AuthStateService } from '../../../auth/services/auth-state.service';
import { ProfileApiService } from '../../services/profile-api.service';

import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar';

const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {

  const newPassword = control.get('newPassword')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!newPassword || !confirmPassword) {
    return null;
  }

  return newPassword === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    UserAvatarComponent
  ],
  templateUrl: './customer-profile.html',
  styleUrl: './customer-profile.scss',
})
export class ProfileComponent implements OnInit {

  hideCurrentPassword =  true;
  hideNewPassword = true;
  hideConfirmPassword = true;

  private readonly fb = inject(FormBuilder);
  private readonly profileApi = inject(ProfileApiService);
  private readonly authService = inject(AuthService);
  readonly authState = inject(AuthStateService);
  private readonly snackBar = inject(MatSnackBar);

  readonly loadingProfile = signal(true);
  readonly savingPersonalInfo = signal(false);
  readonly savingPassword = signal(false);
  readonly uploadingAvatar = signal(false);
  readonly removingAvatar = signal(false);
  readonly avatarPreviewUrl = signal<string | null>(null);

  readonly personalInfoForm = this.fb.group({

    firstName: ['', [Validators.required, Validators.maxLength(100)]],

    lastName: ['', [Validators.required, Validators.maxLength(100)]],

    nic: ['', [Validators.required, Validators.maxLength(100)]],

    dob: ['', [Validators.required, Validators.maxLength(100)]],

    email: [{
      value: '',
      disabled: true,
    },
    ],

    phone: ['', [Validators.maxLength(20)]],

  });

  readonly securityForm = this.fb.group(
    {
      currentPassword: ['', Validators.required],

      newPassword: ['', [Validators.required, Validators.minLength(8)]],

      confirmPassword: ['', Validators.required],

    }, { validators: passwordsMatchValidator }
  );

  ngOnInit(): void {
    const cached = this.authState.user();

    if (cached) {
      this.personalInfoForm.patchValue({
        firstName: cached.firstName ?? '',
        lastName: cached.lastName ?? '',
        nic: cached.nic ?? '',
        dob: cached.dob ?? '',
        email: cached.email ?? '',
        phone: cached.phone ?? '',
      });
    }

    this.loadProfile();
  }

  private loadProfile(): void {
    this.profileApi.getMe().pipe(

      finalize(() => {
        this.loadingProfile.set(false);
      }),

    ).subscribe({

      next: (dto) => {
        this.personalInfoForm.patchValue({
          firstName: dto.first_name ?? '',
          lastName: dto.last_name ?? '',
          nic: dto.nic_number ?? '',
          dob: dto.date_of_birth ?? '',
          email: dto.email ?? '',
          phone: dto.phone ?? '',
        });

        this.authService.applyUpdatedUser(dto);
      },

      error: (err: HttpErrorResponse) => {

        this.snackBar.open(
          toAppError(err).message,
          'Dismiss',
          {
            duration: 5000,
          },
        );

      },
    });
  }

  get fullName(): string {
    const user = this.authState.user();
    return `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || 'Your Profile';
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      this.snackBar.open('Please choose a JPG, PNG or WEBP image.', 'Dismiss', { duration: 5000 });
      input.value = '';
      return;
    }

    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      this.snackBar.open('Image must be smaller than 5MB.', 'Dismiss', { duration: 5000 });
      input.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    this.avatarPreviewUrl.set(objectUrl);
    this.uploadingAvatar.set(true);

    this.profileApi.uploadAvatar(file).pipe(
      finalize(() => {
        this.uploadingAvatar.set(false);
        input.value = '';
      }),
    )
      .subscribe({
        next: (dto) => {
          this.authService.applyUpdatedUser(dto);
          this.avatarPreviewUrl.set(null);
          URL.revokeObjectURL(objectUrl);

          this.snackBar.open('Profile photo updated.', 'Dismiss', { duration: 3000 });
        },
        error: (err: HttpErrorResponse) => {
          this.avatarPreviewUrl.set(null);
          URL.revokeObjectURL(objectUrl);

          this.snackBar.open(toAppError(err).message, 'Dismiss', { duration: 5000 });
        },
      });
  }


  removeAvatar(): void {
    if (this.removingAvatar() || this.uploadingAvatar() || !this.authState.user()?.avatarUrl) {
      return;
    }

    this.removingAvatar.set(true);

    this.profileApi.removeAvatar().pipe(
      finalize(() => {
        this.removingAvatar.set(false);
      }),
    )
      .subscribe({
        next: (dto) => {
          this.authService.applyUpdatedUser(dto);
          this.snackBar.open('Profile photo removed.', 'Dismiss', { duration: 3000 });
        },
        error: (err: HttpErrorResponse) => {
          this.snackBar.open(toAppError(err).message, 'Dismiss', { duration: 5000 });
        },
      });
  }


  saveProfile(): void {

    if (this.personalInfoForm.invalid || this.savingPersonalInfo()) {
      this.personalInfoForm.markAllAsTouched();
      return;
    }

    this.savingPersonalInfo.set(true);

    const { firstName, lastName, phone, nic, dob } = this.personalInfoForm.getRawValue();

    this.profileApi.updateProfile({

      first_name: firstName?.trim() ?? '',
      last_name: lastName?.trim() ?? '',
      phone: phone?.trim() || undefined,
      nic_number: nic?.trim() || undefined,
      date_of_birth: dob?.trim() || undefined,

    }).pipe(

      finalize(() => {
        this.savingPersonalInfo.set(false);
      }),

    ).subscribe({

      next: (dto) => {
        this.authService.applyUpdatedUser(dto);
        this.snackBar.open('Profile updated.', 'Dismiss', { duration: 3000 });
      },
      error: (err: HttpErrorResponse) => {
        this.snackBar.open(toAppError(err).message, 'Dismiss', { duration: 5000 });
      },

    });
  }

  cancelProfileEdit(): void {
    const user = this.authState.user();

    this.personalInfoForm.patchValue({

      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      nic: user?.nic ?? '',
      dob: user?.dob ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',

    });
  }

  changePassword(): void {

    if (this.securityForm.invalid || this.savingPassword()) {

      this.securityForm.markAllAsTouched();
      return;

    }

    this.savingPassword.set(true);

    const { currentPassword, newPassword } = this.securityForm.getRawValue();

    this.profileApi.changePassword({

      current_password: currentPassword ?? '',
      new_password: newPassword ?? '',

    }).pipe(

      finalize(() => {
        this.savingPassword.set(false);
      }),

    ).subscribe({

      next: () => {
        this.securityForm.reset();

        this.snackBar.open(
          'Password updated.',
          'Dismiss',
          {
            duration: 3000,
          },
        );

      },

      error: (err: HttpErrorResponse) => {

        this.snackBar.open(
          toAppError(err).message,
          'Dismiss',
          {
            duration: 5000,
          },
        );

      },

    });
  }
}
