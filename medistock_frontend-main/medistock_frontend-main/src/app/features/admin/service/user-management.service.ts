import { Injectable, computed, signal } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { UserApiService } from './user-api.service';
import { toCreateUserRequestDto, toManagedUser, toPatchUserRequestDto, toStatusPatchRequestDto } from './user.mapper';
import { AppError } from '../../../core/models/api-error.model';
import { CreateUserPayload, ManagedUser, UpdateStatusPayload, UpdateUserPayload, UserAccountStatus, UserRoleId, UserSort, UserStats } from '../../../core/models/user.model';
import { UserResponseDto } from '../../../core/models/user-api.model';

const PAGE_SIZE = 10;
const STATS_BUCKET_CAP = 100;

const EMPTY_STATS: UserStats = {
  total: 0,
  active: 0,
  inactive: 0,
  suspended: 0,
  pending: 0,
  approximate: false,
};

@Injectable({ providedIn: 'root' })
export class UserManagementService {
  private readonly usersSig = signal<ManagedUser[]>([]);
  private readonly loadingSig = signal(false);
  private readonly errorSig = signal<AppError | null>(null);
  private readonly hasNextPageSig = signal(false);
  private readonly pageSig = signal(1);

  private readonly statsSig = signal<UserStats>(EMPTY_STATS);
  private readonly statsLoadingSig = signal(false);

  private readonly filtersSig = signal<{
    search: string;
    status: UserAccountStatus | 'all';
    roleId: UserRoleId | 'all';
  }>({
    search: '',

    status: 'all',

    roleId: 'all',
  });

  private readonly sortSig = signal<UserSort>({
    key: 'created_at',

    direction: 'desc',
  });

  readonly users = this.usersSig.asReadonly();

  readonly loading = this.loadingSig.asReadonly();

  readonly error = this.errorSig.asReadonly();

  readonly page = this.pageSig.asReadonly();

  readonly hasNextPage = this.hasNextPageSig.asReadonly();

  readonly hasPrevPage = computed(() => this.pageSig() > 1);

  readonly filters = this.filtersSig.asReadonly();

  readonly sort = this.sortSig.asReadonly();

  readonly stats = this.statsSig.asReadonly();

  readonly statsLoading = this.statsLoadingSig.asReadonly();

  readonly pageSize = PAGE_SIZE;

  readonly sortedUsers = computed(() => {
    const { key, direction } = this.sortSig();

    const rows = [...this.usersSig()];

    const dir = direction === 'asc' ? 1 : -1;

    rows.sort((a, b) => {
      switch (key) {
        case 'first_name':
          return a.fullName.localeCompare(b.fullName) * dir;

        case 'email':
          return a.email.localeCompare(b.email) * dir;

        case 'status':
          return a.status.localeCompare(b.status) * dir;

        case 'created_at':

        default:
          return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
      }
    });

    return rows;
  });

  readonly approxTotalItems = computed(() => this.statsSig().total);

  constructor(private readonly userApi: UserApiService) {}

  loadUsers(): void {
    this.loadingSig.set(true);

    this.errorSig.set(null);

    const filters = this.filtersSig();

    const offset = (this.pageSig() - 1) * PAGE_SIZE;

    this.userApi
      .list({
        offset,
        limit: PAGE_SIZE + 1,
        search: filters.search || undefined,
        status: filters.status === 'all' ? undefined : filters.status,
        role_id: filters.roleId === 'all' ? undefined : filters.roleId,
      })
      .pipe(
        map((response) => {
          const rows = response.data;

          const knownRoleId = filters.roleId === 'all' ? undefined : filters.roleId;

          return rows.map((dto) => toManagedUser(dto, knownRoleId));
        }),

        catchError((err: AppError) => this.handleError(err)),
      )
      .subscribe((rows) => {
        if (rows === null) {
          return;
        }

        this.hasNextPageSig.set(rows.length > PAGE_SIZE);

        this.usersSig.set(rows.slice(0, PAGE_SIZE));

        this.loadingSig.set(false);
      });
  }

  setSearch(search: string): void {
    this.filtersSig.update((f) => ({
      ...f,
      search,
    }));

    this.pageSig.set(1);
    this.loadUsers();
  }

  setStatusFilter(status: UserAccountStatus | 'all'): void {
    this.filtersSig.update((f) => ({
      ...f,
      status,
    }));

    this.pageSig.set(1);
    this.loadUsers();
  }

  setRoleFilter(roleId: UserRoleId | 'all'): void {
    this.filtersSig.update((f) => ({
      ...f,
      roleId,
    }));

    this.pageSig.set(1);
    this.loadUsers();
  }

  setSort(sort: UserSort): void {
    this.sortSig.set(sort);
  }

  nextPage(): void {
    if (!this.hasNextPageSig()) {
      return;
    }

    this.pageSig.update((p) => p + 1);

    this.loadUsers();
  }

  prevPage(): void {
    if (this.pageSig() <= 1) {
      return;
    }

    this.pageSig.update((p) => p - 1);
    this.loadUsers();
  }

  goToPage(page: number): void {
    if (page < 1 || page === this.pageSig()) {
      return;
    }

    this.pageSig.set(page);
    this.loadUsers();
  }

  refresh(): void {
    this.loadUsers();
    this.loadStats();
  }

  loadStats(): void {
    this.statsLoadingSig.set(true);

    const bucket = (status: UserAccountStatus): Observable<UserResponseDto[]> =>
      this.userApi
        .list({
          offset: 0,
          limit: STATS_BUCKET_CAP,
          status,
        })
        .pipe(
          map((response) => response.data),

          catchError(() => of([])),
        );

    forkJoin({
      active: bucket(UserAccountStatus.ACTIVE),
      inactive: bucket(UserAccountStatus.INACTIVE),
      suspended: bucket(UserAccountStatus.SUSPENDED),
      pending: bucket(UserAccountStatus.PENDING),
    }).subscribe({
      next: ({ active, inactive, suspended, pending }) => {
        const counts = {
          active: active.length,
          inactive: inactive.length,
          suspended: suspended.length,
          pending: pending.length,
        };

        this.statsSig.set({
          total: counts.active + counts.inactive + counts.suspended + counts.pending,

          ...counts,

          approximate: Object.values(counts).some((count) => count === STATS_BUCKET_CAP),
        });

        this.statsLoadingSig.set(false);
      },

      error: () => {
        this.statsLoadingSig.set(false);
      },
    });
  }

  getById(userId: number): Observable<ManagedUser> {
    return this.userApi.getById(userId).pipe(map((dto) => toManagedUser(dto)));
  }

  createUser(payload: CreateUserPayload): Observable<ManagedUser> {
    return this.userApi.create(toCreateUserRequestDto(payload)).pipe(
      map((dto) => toManagedUser(dto, payload.roleId)),
      tap(() => this.refresh()),
    );
  }

  updateUser(userId: number, payload: UpdateUserPayload): Observable<ManagedUser> {
    const { roleId, ...profileFields } = payload;

    const hasProfileChanges = Object.keys(profileFields).length > 0;

    const profileUpdate$ = hasProfileChanges
      ? this.userApi.patch(userId, toPatchUserRequestDto(profileFields))
      : this.userApi.getById(userId);

    return profileUpdate$.pipe(
      switchMap((dto) =>
        roleId === undefined
          ? of(toManagedUser(dto, roleId))
          : this.userApi
              .updateRole(userId, {
                role_id: roleId,
              })
              .pipe(map((updated) => toManagedUser(updated, roleId))),
      ),

      tap(() => this.refresh()),
    );
  }

  updateStatus(userId: number, payload: UpdateStatusPayload): Observable<ManagedUser> {
    return this.userApi.updateStatus(userId, toStatusPatchRequestDto(payload)).pipe(
      map((dto) => toManagedUser(dto)),
      tap(() => this.refresh()),
    );
  }

  deleteUser(userId: number): Observable<void> {
    return this.userApi.delete(userId).pipe(tap(() => this.refresh()));
  }

  private handleError(err: AppError): Observable<null> {
    this.errorSig.set(err);
    this.loadingSig.set(false);

    return of(null);
  }
}
