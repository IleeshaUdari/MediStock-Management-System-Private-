import { Injectable, computed, signal } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, tap } from 'rxjs';
import { PharmacyApiService } from './pharmacy-api.service';
import { toCreatePharmacyRequestDto, toManagedPharmacy, toStatusPatchRequestDto, toUpdatePharmacyRequestDto } from './pharmacy.mapper';
import { AppError } from '../../../core/models/api-error.model';
import { CreatePharmacyPayload, ManagedPharmacy, PharmacySort, PharmacyStats, PharmacyStatus, UpdatePharmacyPayload, UpdatePharmacyStatusPayload } from '../../../core/models/pharmacy.model';
import { PharmacyResponseDto } from '../../../core/models/pharmacy-api.model';

const PAGE_SIZE = 10;
const STATS_BUCKET_CAP = 100;

const EMPTY_STATS: PharmacyStats = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  suspended: 0,
  approximate: false,
};

@Injectable({ providedIn: 'root' })
export class PharmacyManagementService {

  private readonly pharmaciesSig = signal<ManagedPharmacy[]>([]);
  private readonly loadingSig = signal(false);
  private readonly errorSig = signal<AppError | null>(null);
  private readonly hasNextPageSig = signal(false);
  private readonly pageSig = signal(1);

  private readonly statsSig = signal<PharmacyStats>(EMPTY_STATS);
  private readonly statsLoadingSig = signal(false);

  private readonly filtersSig = signal<{ search: string; status: PharmacyStatus | 'all'; }>({
    search: '',
    status: 'all',
  });

  private readonly sortSig = signal<PharmacySort>({
    key: 'created_at',
    direction: 'desc',
  });

  readonly pharmacies = this.pharmaciesSig.asReadonly();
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

  readonly sortedPharmacies = computed(() => {
    const { key, direction } = this.sortSig();
    const rows = [...this.pharmaciesSig()];
    const dir = direction === 'asc' ? 1 : -1;

    rows.sort((a, b) => {
      switch (key) {
        case 'pharmacy_name':
          return a.pharmacyName.localeCompare(b.pharmacyName) * dir;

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

  constructor(private readonly pharmacyApi: PharmacyApiService) {}

  loadPharmacies(): void {
    this.loadingSig.set(true);
    this.errorSig.set(null);

    const filters = this.filtersSig();
    const offset = (this.pageSig() - 1) * PAGE_SIZE;

    this.pharmacyApi
      .list({
        offset,
        limit: PAGE_SIZE + 1,
        search: filters.search || undefined,
        status: filters.status === 'all' ? undefined : filters.status,
      })
      .pipe(
        map((response) => response.data.map((dto) => toManagedPharmacy(dto))),
        catchError((err: AppError) => this.handleError(err)),
      )
      .subscribe((rows) => {
        if (rows === null) {
          return;
        }

        this.hasNextPageSig.set(rows.length > PAGE_SIZE);
        this.pharmaciesSig.set(rows.slice(0, PAGE_SIZE));
        this.loadingSig.set(false);
      });
  }

  setSearch(search: string): void {
    this.filtersSig.update((f) => ({ ...f, search }));
    this.pageSig.set(1);
    this.loadPharmacies();
  }

  setStatusFilter(status: PharmacyStatus | 'all'): void {
    this.filtersSig.update((f) => ({ ...f, status }));
    this.pageSig.set(1);
    this.loadPharmacies();
  }

  setSort(sort: PharmacySort): void {
    this.sortSig.set(sort);
  }

  goToPage(page: number): void {
    if (page < 1 || page === this.pageSig()) {
      return;
    }

    this.pageSig.set(page);
    this.loadPharmacies();
  }

  refresh(): void {
    this.loadPharmacies();
    this.loadStats();
  }

  loadStats(): void {
    this.statsLoadingSig.set(true);

    const bucket = (status: PharmacyStatus): Observable<PharmacyResponseDto[]> =>
      this.pharmacyApi.list({ offset: 0, limit: STATS_BUCKET_CAP, status }).pipe(
        map((response) => response.data),
        catchError(() => of([])),
      );

    forkJoin({
      pending: bucket(PharmacyStatus.PENDING),
      approved: bucket(PharmacyStatus.APPROVED),
      rejected: bucket(PharmacyStatus.REJECTED),
      suspended: bucket(PharmacyStatus.SUSPENDED),
    }).subscribe({
      next: ({ pending, approved, rejected, suspended }) => {
        const counts = {
          pending: pending.length,
          approved: approved.length,
          rejected: rejected.length,
          suspended: suspended.length,
        };

        this.statsSig.set({
          total: counts.pending + counts.approved + counts.rejected + counts.suspended,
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

  getById(pharmacyId: number): Observable<ManagedPharmacy> {
    return this.pharmacyApi.getById(pharmacyId).pipe(map((dto) => toManagedPharmacy(dto)));
  }

  createPharmacy(payload: CreatePharmacyPayload): Observable<ManagedPharmacy> {
    return this.pharmacyApi.create(toCreatePharmacyRequestDto(payload)).pipe(
      map((dto) => toManagedPharmacy(dto)),
      tap(() => this.refresh()),
    );
  }

  updatePharmacy(pharmacyId: number, payload: UpdatePharmacyPayload): Observable<ManagedPharmacy> {
    return this.pharmacyApi.update(pharmacyId, toUpdatePharmacyRequestDto(payload)).pipe(
      map((dto) => toManagedPharmacy(dto)),
      tap(() => this.refresh()),
    );
  }

  updateStatus(pharmacyId: number, payload: UpdatePharmacyStatusPayload): Observable<ManagedPharmacy> {
    return this.pharmacyApi.updateStatus(pharmacyId, toStatusPatchRequestDto(payload)).pipe(
      map((dto) => toManagedPharmacy(dto)),
      tap(() => this.refresh()),
    );
  }

  deletePharmacy(pharmacyId: number): Observable<void> {
    return this.pharmacyApi.delete(pharmacyId).pipe(tap(() => this.refresh()));
  }

  private handleError(err: AppError): Observable<null> {
    this.errorSig.set(err);
    this.loadingSig.set(false);

    return of(null);
  }
}
