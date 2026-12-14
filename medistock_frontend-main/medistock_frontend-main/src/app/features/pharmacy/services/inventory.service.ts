import { Injectable, computed, signal } from '@angular/core';
import { Observable, delay, of, tap } from 'rxjs';
import {  InventoryCategory,  InventoryFilters, InventoryItem, InventorySort, InventoryStats, InventoryStatus } from '../../../core/models/inventory.model';

const PAGE_SIZE = 10;


const MOCK_INVENTORY: InventoryItem[] = [
  { id: 1, medicineName: 'Amoxicillin 500mg', variant: 'Capsules (100 pack)', sku: 'MED-AMX-058', category: InventoryCategory.ANTIBIOTICS, quantity: 150, unitPrice: 12.0, expiryDate: '2025-10-15', status: InventoryStatus.IN_STOCK },
  { id: 2, medicineName: 'Ibuprofen 200mg', variant: 'Tablets (50 pack)', sku: 'MED-IBU-029', category: InventoryCategory.ANALGESICS, quantity: 12, unitPrice: 4.5, expiryDate: '2024-12-20', status: InventoryStatus.LOW_STOCK },
  { id: 3, medicineName: 'Lisinopril 10mg', variant: 'Tablets (30 pack)', sku: 'MED-LIS-010', category: InventoryCategory.CARDIOVASCULAR, quantity: 45, unitPrice: 8.75, expiryDate: '2023-08-05', status: InventoryStatus.EXPIRED },
  { id: 4, medicineName: 'Atorvastatin 20mg', variant: 'Tablets (90 pack)', sku: 'MED-ATE-029', category: InventoryCategory.CARDIOVASCULAR, quantity: 210, unitPrice: 15.5, expiryDate: '2026-03-11', status: InventoryStatus.IN_STOCK },
  { id: 5, medicineName: 'Metformin 500mg', variant: 'Tablets (60 pack)', sku: 'MED-MET-014', category: InventoryCategory.ANTIDIABETIC, quantity: 8, unitPrice: 6.2, expiryDate: '2025-01-30', status: InventoryStatus.LOW_STOCK },
  { id: 6, medicineName: 'Vitamin C 1000mg', variant: 'Tablets (100 pack)', sku: 'MED-VTC-002', category: InventoryCategory.VITAMINS, quantity: 320, unitPrice: 9.99, expiryDate: '2026-07-19', status: InventoryStatus.IN_STOCK },
  { id: 7, medicineName: 'Salbutamol Inhaler', variant: 'Inhaler (200 doses)', sku: 'MED-SAL-077', category: InventoryCategory.RESPIRATORY, quantity: 0, unitPrice: 18.25, expiryDate: '2025-05-02', status: InventoryStatus.OUT_OF_STOCK },
  { id: 8, medicineName: 'Omeprazole 20mg', variant: 'Capsules (28 pack)', sku: 'MED-OME-041', category: InventoryCategory.GASTROINTESTINAL, quantity: 95, unitPrice: 7.4, expiryDate: '2025-11-08', status: InventoryStatus.IN_STOCK },
  { id: 9, medicineName: 'Paracetamol 500mg', variant: 'Tablets (100 pack)', sku: 'MED-PAR-003', category: InventoryCategory.ANALGESICS, quantity: 18, unitPrice: 3.2, expiryDate: '2024-09-14', status: InventoryStatus.LOW_STOCK },
  { id: 10, medicineName: 'Azithromycin 250mg', variant: 'Capsules (6 pack)', sku: 'MED-AZI-066', category: InventoryCategory.ANTIBIOTICS, quantity: 60, unitPrice: 11.1, expiryDate: '2023-12-01', status: InventoryStatus.EXPIRED },
  { id: 11, medicineName: 'Cetirizine 10mg', variant: 'Tablets (30 pack)', sku: 'MED-CET-021', category: InventoryCategory.RESPIRATORY, quantity: 140, unitPrice: 5.6, expiryDate: '2026-02-27', status: InventoryStatus.IN_STOCK },
  { id: 12, medicineName: 'Insulin Glargine', variant: 'Injection Pen (3ml)', sku: 'MED-INS-091', category: InventoryCategory.ANTIDIABETIC, quantity: 5, unitPrice: 42.0, expiryDate: '2025-04-18', status: InventoryStatus.LOW_STOCK },
];

@Injectable({ providedIn: 'root' })
export class InventoryService {

  private readonly itemsSig = signal<InventoryItem[]>([]);
  private readonly loadingSig = signal(false);
  private readonly pageSig = signal(1);

  private readonly filtersSig = signal<InventoryFilters>({
    search: '',
    category: 'all',
    status: 'all',
  });

  private readonly sortSig = signal<InventorySort>({
    key: 'expiryDate',
    direction: 'asc',
  });

  readonly loading = this.loadingSig.asReadonly();
  readonly page = this.pageSig.asReadonly();
  readonly filters = this.filtersSig.asReadonly();
  readonly sort = this.sortSig.asReadonly();
  readonly pageSize = PAGE_SIZE;

  readonly filteredItems = computed(() => {

    const { search, category, status } = this.filtersSig();
    const term = search.trim().toLowerCase();

    return this.itemsSig().filter((item) => {

      const matchesSearch =
        !term ||
        item.medicineName.toLowerCase().includes(term) ||
        item.sku.toLowerCase().includes(term);

      const matchesCategory = category === 'all' || item.category === category;
      const matchesStatus = status === 'all' || item.status === status;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  });

  readonly sortedItems = computed(() => {

    const { key, direction } = this.sortSig();
    const rows = [...this.filteredItems()];
    const dir = direction === 'asc' ? 1 : -1;

    rows.sort((a, b) => {
      switch (key) {
        case 'quantity':
          return (a.quantity - b.quantity) * dir;
        case 'unitPrice':
          return (a.unitPrice - b.unitPrice) * dir;
        case 'status':
          return a.status.localeCompare(b.status) * dir;
        case 'name':
          return a.medicineName.localeCompare(b.medicineName) * dir;
        case 'expiryDate':
        default:
          return (
            (new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()) * dir
          );
      }
    });

    return rows;
  });

  readonly totalItems = computed(() => this.sortedItems().length);

  readonly pagedItems = computed(() => {
    const start = (this.pageSig() - 1) * PAGE_SIZE;
    return this.sortedItems().slice(start, start + PAGE_SIZE);
  });

  readonly hasNextPage = computed(() => this.pageSig() * PAGE_SIZE < this.totalItems());

  readonly stats = computed<InventoryStats>(() => {
    const rows = this.itemsSig();
    return {
      total: rows.length,
      inStock: rows.filter((r) => r.status === InventoryStatus.IN_STOCK).length,
      lowStock: rows.filter((r) => r.status === InventoryStatus.LOW_STOCK).length,
      expired: rows.filter((r) => r.status === InventoryStatus.EXPIRED).length,
    };
  });

  refresh(): void {

    this.loadingSig.set(true);

    of(MOCK_INVENTORY)
      .pipe(delay(250))
      .subscribe((rows) => {
        this.itemsSig.set(rows);
        this.loadingSig.set(false);
      });
  }

  setSearch(search: string): void {
    this.filtersSig.update((f) => ({ ...f, search }));
    this.pageSig.set(1);
  }

  setCategoryFilter(category: InventoryCategory | 'all'): void {
    this.filtersSig.update((f) => ({ ...f, category }));
    this.pageSig.set(1);
  }

  setStatusFilter(status: InventoryStatus | 'all'): void {
    this.filtersSig.update((f) => ({ ...f, status }));
    this.pageSig.set(1);
  }

  clearFilters(): void {
    this.filtersSig.set({ search: '', category: 'all', status: 'all' });
    this.pageSig.set(1);
  }

  setSort(sort: InventorySort): void {
    this.sortSig.set(sort);
  }

  goToPage(page: number): void {
    if (page < 1 || page === this.pageSig()) {
      return;
    }
    this.pageSig.set(page);
  }

  deleteItem(id: number): Observable<void> {
    return of(undefined).pipe(
      delay(200),
      tap(() => this.itemsSig.update((rows) => rows.filter((row) => row.id !== id))),
    );
  }
}
