
export interface CategoryOption {
  id: number;
  name: string;
}

export interface MedicineCategoryOption {
  id: number;
  name: string;
}

export interface ProductImageDraft {
  clientId: string;
  file: File;
  previewUrl: string;
  isPrimary: boolean;
  displayOrder: number;
}

export interface MedicineCreatePayload {
  name: string;
  generic_name: string | null;
  category_id: number | null;
  medicine_categories_id: number;
  manufacturer: string | null;
  brand: string | null;
  description: string | null;
  composition: string | null;
  strength: string | null;
  pack_size: string | null;
  requires_prescription: boolean;
  is_controlled_substance: boolean;
  storage_instructions: string | null;
}

export interface PharmacyMedicineCreatePayload {
  sku: string | null;
  price: number;
  discount_price: number | null;
  stock_quantity: number;
  reorder_level: number;
  batch_number: string | null;
  expiry_date: string; // ISO yyyy-MM-dd
  is_available: boolean;
}

export interface ProductCreateRequest {
  medicine: MedicineCreatePayload;
  pharmacyMedicine: PharmacyMedicineCreatePayload;
  images: ProductImageDraft[];
}
