/**
 * user-view-dialog.ts
 * -------------------------------------------------------------------------
 * Purpose:
 *   Read-only profile popup for a single user, opened from the "eye" icon
 *   in the User Management table. Always fetches a fresh record via
 *   GET /api/users/{id} (UserManagementService.getById) rather than reusing
 *   the row from the list cache, so it reflects the latest state.
 * -------------------------------------------------------------------------
 */
import { Component, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { UserManagementService } from '../../../admin/service/user-management.service';
import {
  ManagedUser,
  USER_ROLE_LABELS,
  USER_STATUS_LABELS,
} from '../../../../core/models/user.model';
import { AppError } from '../../../../core/models/api-error.model';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar';

export interface UserViewDialogData {
  userId: number;
}

@Component({
  selector: 'app-user-view-dialog',
  standalone: true,
  imports: [
    MatProgressSpinnerModule,
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    UserAvatarComponent,
  ],
  templateUrl: './user-view-dialog.html',
  styleUrl: './user-view-dialog.scss',
})
export class UserViewDialogComponent implements OnInit {
  protected readonly user = signal<ManagedUser | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<AppError | null>(null);

  protected readonly roleLabels = USER_ROLE_LABELS;
  protected readonly statusLabels = USER_STATUS_LABELS;

  constructor(
    private readonly dialogRef: MatDialogRef<UserViewDialogComponent>,
    private readonly userManagement: UserManagementService,
    @Inject(MAT_DIALOG_DATA) private readonly data: UserViewDialogData,
  ) {}

  ngOnInit(): void {
    this.userManagement.getById(this.data.userId).subscribe({
      next: (user) => {
        this.user.set(user);
        this.loading.set(false);
      },

      error: (err: AppError) => {
        this.error.set(err);
        this.loading.set(false);
      },
    });
  }

  editFromView(): void {
    this.dialogRef.close({ action: 'edit', userId: this.data.userId });
  }

  close(): void {
    this.dialogRef.close();
  }
}
