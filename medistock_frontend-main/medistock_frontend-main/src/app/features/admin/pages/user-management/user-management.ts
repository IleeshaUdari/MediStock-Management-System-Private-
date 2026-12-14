import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { UserManagementService } from '../../service/user-management.service';
import { ManagedUser, USER_ROLE_LABELS,USER_STATUS_LABELS, UserAccountStatus, UserRoleId, UserSortKey } from '../../../../core/models/user.model';

import { PaginationComponent } from '../../../../shared/components/pagination/pagination';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar';
import { ConfirmDialogComponent, ConfirmDialogData,} from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { UserStatCardComponent } from '../../components/user-stat-card/user-stat-card';
import { UserFormDialogComponent, UserFormDialogData } from '../../components/user-form-dialog/user-form-dialog';
import { UserViewDialogComponent, UserViewDialogData } from '../../components/user-view-dialog/user-view-dialog';

@Component({
  selector: 'app-user-management',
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
    MatMenuModule,
    MatTooltipModule,
    PaginationComponent,
    UserAvatarComponent,
    UserStatCardComponent,
  ],
  templateUrl: './user-management.html',
})
export class UserManagementComponent implements OnInit {
  protected readonly statusLabels = USER_STATUS_LABELS;
  protected readonly roleLabels = USER_ROLE_LABELS;
  protected readonly UserAccountStatus = UserAccountStatus;

  protected readonly statusOptions: { value: UserAccountStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'All Statuses' },
    { value: UserAccountStatus.ACTIVE, label: 'Active' },
    { value: UserAccountStatus.INACTIVE, label: 'Inactive' },
    { value: UserAccountStatus.SUSPENDED, label: 'Suspended' },
    { value: UserAccountStatus.PENDING, label: 'Pending' },
  ];

  protected readonly roleOptions: { value: UserRoleId | 'all'; label: string }[] = [
    { value: 'all', label: 'All Roles' },
    { value: UserRoleId.CUSTOMER, label: USER_ROLE_LABELS[UserRoleId.CUSTOMER] },
    { value: UserRoleId.PHARMACY_OWNER, label: USER_ROLE_LABELS[UserRoleId.PHARMACY_OWNER] },
    { value: UserRoleId.ADMIN, label: USER_ROLE_LABELS[UserRoleId.ADMIN] },
  ];

  protected readonly sortOptions: { value: UserSortKey; label: string }[] = [
    { value: 'created_at', label: 'Reg. Date' },
    { value: 'first_name', label: 'Name' },
    { value: 'email', label: 'Email' },
    { value: 'status', label: 'Status' },
  ];

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly statusControl = new FormControl<UserAccountStatus | 'all'>('all', {
    nonNullable: true,
  });
  protected readonly roleControl = new FormControl<UserRoleId | 'all'>('all', { nonNullable: true });
  protected readonly sortControl = new FormControl<UserSortKey>('created_at', { nonNullable: true });

  protected readonly deleteError = signal<string | null>(null);

  constructor(
    protected readonly userManagement: UserManagementService,
    private readonly dialog: MatDialog,
  ) { }

  ngOnInit(): void {
    this.userManagement.refresh();

    this.searchControl.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe((value) => this.userManagement.setSearch(value.trim()));

    this.statusControl.valueChanges.subscribe((value) =>
      this.userManagement.setStatusFilter(value),
    );

    this.roleControl.valueChanges.subscribe((value) => this.userManagement.setRoleFilter(value));

    this.sortControl.valueChanges.subscribe((value) =>
      this.userManagement.setSort({ key: value, direction: 'desc' }),
    );
  }

  trackById(_: number, user: ManagedUser): number {
    return user.id;
  }

  protected get users(): ManagedUser[] {
    return this.userManagement.sortedUsers();
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.statusControl.setValue('all');
    this.roleControl.setValue('all');
  }

  openAddUser(): void {
    const ref = this.dialog.open<UserFormDialogComponent, UserFormDialogData>(
      UserFormDialogComponent,
      { data: { mode: 'create' }, autoFocus: false },
    );

    ref.afterClosed().subscribe();
  }

  openView(user: ManagedUser): void {
    const ref = this.dialog.open<UserViewDialogComponent, UserViewDialogData>(
      UserViewDialogComponent,
      { data: { userId: user.id }, autoFocus: false },
    );

    ref.afterClosed().subscribe((result) => {
      if (result?.action === 'edit') {
        this.openEdit(user);
      }
    });
  }

  openEdit(user: ManagedUser): void {
    const ref = this.dialog.open<UserFormDialogComponent, UserFormDialogData>(
      UserFormDialogComponent,
      { data: { mode: 'edit', user }, autoFocus: false },
    );

    ref.afterClosed().subscribe();
  }

  confirmDelete(user: ManagedUser): void {
     const ref = this.dialog.open<
      ConfirmDialogComponent,
      ConfirmDialogData,
      boolean>(ConfirmDialogComponent, {
      data: {
        title: 'Delete this user?',
        message: `${user.fullName} (${user.email}) will be removed. This action can't be undone from here.`,
        confirmLabel: 'Delete',
        danger: true,
      },
    });

    ref.afterClosed().subscribe((confirmed) => {
      console.log('Delete confirmation:', confirmed);
      console.log('User selected for deletion:', user);
      console.log('User ID:', user.id);

      if (!confirmed) {
        return;
      }

      this.deleteError.set(null);

      this.userManagement.deleteUser(user.id).subscribe({
        next: (response) => {
          console.log('DELETE SUCCESS:', response);
          this.userManagement.refresh();
        },
        error: (err) => {
          console.error('DELETE ERROR:', err);
          this.deleteError.set(
            err?.message ?? 'Failed to delete user',
          );
        },
      });
    });
  }

  protected exportCsv(): void {
    const users = this.users;

    if (!users.length) {
      return;
    }

    const headers = ['User ID', 'Full Name', 'Email', 'Role', 'Status'];

    const rows = users.map((user) => [
      `USR-${user.id.toString().padStart(4, '0')}`,
      user.fullName,
      user.email,
      user.roleId ? this.roleLabels[user.roleId] : 'No Role',
      this.statusLabels[user.status],
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((value) => this.escapeCsvValue(value)).join(','))
      .join('\r\n');

    const blob = new Blob(['\ufeff' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const date = new Date();
    const datePart = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');

    link.href = url;
    link.download = `users-${datePart}.csv`;
    link.style.display = 'none';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  private escapeCsvValue(value: unknown): string {
    const text = String(value ?? '');

    if (text.includes(',') || text.includes('"') || text.includes('\n') || text.includes('\r')) {
      return `"${text.replace(/"/g, '""')}"`;
    }

    return text;
  }

  dismissDeleteError(): void {
    this.deleteError.set(null);
  }
}
