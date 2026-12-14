import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ManagedUser, USER_ROLE_LABELS, USER_STATUS_LABELS, UserAccountStatus, UserRoleId, UserSortKey } from '../../../../core/models/user.model';
import { UserManagementService } from '../../service/user-management.service';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { UserFormDialogComponent, UserFormDialogData } from '../../components/user-form-dialog/user-form-dialog';
import { UserViewDialogComponent, UserViewDialogData } from '../../components/user-view-dialog/user-view-dialog';

interface RoleSummary {
  id: UserRoleId;
  label: string;
  description: string;
  count: number;
  active: number;
  inactive: number;
  color: 'blue' | 'cyan' | 'indigo';
}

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
    UserAvatarComponent
  ],
  templateUrl: './role-management.html',
  styleUrl: './role-management.scss',
})

export class RoleManagementComponent implements OnInit {
  protected readonly statusLabels = USER_STATUS_LABELS;
  protected readonly roleLabels = USER_ROLE_LABELS;
  protected readonly UserAccountStatus = UserAccountStatus;

  protected readonly statusOptions: {
    value: UserAccountStatus | 'all';
    label: string;
  }[] = [
    {
      value: 'all',
      label: 'All Statuses',
    },
    {
      value: UserAccountStatus.ACTIVE,
      label: 'Active',
    },
    {
      value: UserAccountStatus.INACTIVE,
      label: 'Inactive',
    },
    {
      value: UserAccountStatus.SUSPENDED,
      label: 'Suspended',
    },
    {
      value: UserAccountStatus.PENDING,
      label: 'Pending',
    },
  ];

  protected readonly roleOptions: {
    value: UserRoleId | 'all';
    label: string;
  }[] = [
    {
      value: 'all',
      label: 'All Roles',
    },
    {
      value: UserRoleId.CUSTOMER,
      label: USER_ROLE_LABELS[UserRoleId.CUSTOMER],
    },
    {
      value: UserRoleId.PHARMACY_OWNER,
      label: USER_ROLE_LABELS[UserRoleId.PHARMACY_OWNER],
    },
    {
      value: UserRoleId.ADMIN,
      label: USER_ROLE_LABELS[UserRoleId.ADMIN],
    },
  ];

  protected readonly sortOptions: {
    value: UserSortKey;
    label: string;
  }[] = [
    {
      value: 'created_at',
      label: 'Reg. Date (Newest)',
    },
    {
      value: 'first_name',
      label: 'Name',
    },
    {
      value: 'email',
      label: 'Email',
    },
    {
      value: 'status',
      label: 'Status',
    },
  ];

  protected readonly searchControl = new FormControl('', {
    nonNullable: true,
  });

  protected readonly statusControl = new FormControl<UserAccountStatus | 'all'>('all', {
    nonNullable: true,
  });

  protected readonly roleControl = new FormControl<UserRoleId | 'all'>('all', {
    nonNullable: true,
  });

  protected readonly sortControl = new FormControl<UserSortKey>('created_at', {
    nonNullable: true,
  });

  protected readonly deleteError = signal<string | null>(null);

  constructor(
    protected readonly userManagement: UserManagementService,
    private readonly dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.userManagement.refresh();

    this.searchControl.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe((value) => {
        this.userManagement.setSearch(value.trim());
      });

    this.statusControl.valueChanges.subscribe((value) => {
      this.userManagement.setStatusFilter(value);
    });

    this.roleControl.valueChanges.subscribe((value) => {
      this.userManagement.setRoleFilter(value);
    });

    this.sortControl.valueChanges.subscribe((value) => {
      this.userManagement.setSort({
        key: value,
        direction: 'desc',
      });
    });
  }

  protected get users(): ManagedUser[] {
    return this.userManagement.sortedUsers();
  }

  protected get totalUsers(): number {
    return this.userManagement.stats().total;
  }

  protected get activeUsers(): number {
    return this.userManagement.stats().active;
  }

  protected get inactiveUsers(): number {
    return this.userManagement.stats().inactive;
  }

  protected get suspendedUsers(): number {
    return this.userManagement.stats().suspended;
  }

  protected get roleSummaries(): RoleSummary[] {
    const users = this.users;

    const adminUsers = users.filter((user) => user.roleId === UserRoleId.ADMIN);

    const pharmacyUsers = users.filter((user) => user.roleId === UserRoleId.PHARMACY_OWNER);

    const customerUsers = users.filter((user) => user.roleId === UserRoleId.CUSTOMER);

    return [
      {
        id: UserRoleId.ADMIN,
        label: USER_ROLE_LABELS[UserRoleId.ADMIN],
        description: 'Full system control',
        count: adminUsers.length,
        active: adminUsers.filter((user) => user.status === 'active').length,
        inactive: adminUsers.filter((user) => user.status !== 'active').length,
        color: 'blue',
      },
      {
        id: UserRoleId.PHARMACY_OWNER,
        label: USER_ROLE_LABELS[UserRoleId.PHARMACY_OWNER],
        description: 'Manage inventory & orders',
        count: pharmacyUsers.length,
        active: pharmacyUsers.filter((user) => user.status === 'active').length,
        inactive: pharmacyUsers.filter((user) => user.status !== 'active').length,
        color: 'cyan',
      },
      {
        id: UserRoleId.CUSTOMER,
        label: USER_ROLE_LABELS[UserRoleId.CUSTOMER],
        description: 'Browse & purchase medicines',
        count: customerUsers.length,
        active: customerUsers.filter((user) => user.status === 'active').length,
        inactive: customerUsers.filter((user) => user.status !== 'active').length,
        color: 'indigo',
      },
    ];
  }

  protected get roleTotal(): number {
    return this.roleSummaries.reduce((total, role) => total + role.count, 0);
  }

  protected rolePercentage(count: number): number {
    if (this.roleTotal === 0) {
      return 0;
    }

    return Math.round((count / this.roleTotal) * 1000) / 10;
  }

  protected roleWidth(count: number): string {
    if (this.roleTotal === 0) {
      return '0%';
    }

    return `${Math.max((count / this.roleTotal) * 100, 2)}%`;
  }

  protected roleInitial(role: RoleSummary): string {
    if (role.id === UserRoleId.ADMIN) {
      return 'A';
    }

    if (role.id === UserRoleId.PHARMACY_OWNER) {
      return 'P';
    }

    return 'C';
  }

  protected trackById(_: number, user: ManagedUser): number {
    return user.id;
  }

  protected clearFilters(): void {
    this.searchControl.setValue('');
    this.statusControl.setValue('all');
    this.roleControl.setValue('all');
    this.sortControl.setValue('created_at');
  }

  protected openAddUser(): void {
    const ref = this.dialog.open<UserFormDialogComponent, UserFormDialogData>(
      UserFormDialogComponent,
      {
        data: {
          mode: 'create',
        },
        autoFocus: false,
      },
    );

    ref.afterClosed().subscribe(() => {
      this.userManagement.refresh();
    });
  }

  protected openView(user: ManagedUser): void {
    const ref = this.dialog.open<UserViewDialogComponent, UserViewDialogData>(
      UserViewDialogComponent,
      {
        data: {
          userId: user.id,
        },
        autoFocus: false,
      },
    );

    ref.afterClosed().subscribe((result) => {
      if (result?.action === 'edit') {
        this.openEdit(user);
      }
    });
  }

  protected openEdit(user: ManagedUser): void {
    const ref = this.dialog.open<UserFormDialogComponent, UserFormDialogData>(
      UserFormDialogComponent,
      {
        data: {
          mode: 'edit',
          user,
        },
        autoFocus: false,
      },
    );

    ref.afterClosed().subscribe(() => {
      this.userManagement.refresh();
    });
  }

  protected confirmDelete(user: ManagedUser): void {
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(
      ConfirmDialogComponent,
      {
        data: {
          title: 'Delete this user?',
          message: `${user.fullName} (${user.email}) will be removed. This action can't be undone from here.`,
          confirmLabel: 'Delete',
          danger: true,
        },
      },
    );

    ref.afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      this.deleteError.set(null);

      this.userManagement.deleteUser(user.id).subscribe({
        next: () => {
          this.userManagement.refresh();
        },
        error: (err) => {
          this.deleteError.set(err?.message ?? 'Failed to delete user');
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

  protected dismissDeleteError(): void {
    this.deleteError.set(null);
  }
}
