
export enum InventoryStatus {
  IN_STOCK = 'in_stock',
  LOW_STOCK = 'low_stock',
  EXPIRED = 'expired',
  OUT_OF_STOCK = 'out_of_stock',
}

export enum InventoryCategory {
  ANTIBIOTICS = 'Antibiotics',
  ANALGESICS = 'Analgesics',
  CARDIOVASCULAR = 'Cardiovascular',
  ANTIDIABETIC = 'Antidiabetic',
  VITAMINS = 'Vitamins & Supplements',
  RESPIRATORY = 'Respiratory',
  GASTROINTESTINAL = 'Gastrointestinal',
}

export const INVENTORY_STATUS_LABELS: Record<InventoryStatus, string> = {
  [InventoryStatus.IN_STOCK]: 'In Stock',
  [InventoryStatus.LOW_STOCK]: 'Low Stock',
  [InventoryStatus.EXPIRED]: 'Expired',
  [InventoryStatus.OUT_OF_STOCK]: 'Out of Stock',
};

export type InventorySortKey = 'name' | 'quantity' | 'unitPrice' | 'expiryDate' | 'status';

export interface InventorySort {
  key: InventorySortKey;
  direction: 'asc' | 'desc';
}

export interface InventoryFilters {
  search: string;
  category: InventoryCategory | 'all';
  status: InventoryStatus | 'all';
}

export interface InventoryItem {
  id: number;
  medicineName: string;
  variant: string;
  sku: string;
  category: InventoryCategory;
  quantity: number;
  unitPrice: number;
  expiryDate: string;
  status: InventoryStatus;
}

export interface InventoryStats {
  total: number;
  inStock: number;
  lowStock: number;
  expired: number;
}
