export enum PharmacyStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended',
}

export const PHARMACY_STATUS_LABELS: Record<PharmacyStatus, string> = {
  [PharmacyStatus.PENDING]: 'Pending Verification',
  [PharmacyStatus.APPROVED]: 'Verified',
  [PharmacyStatus.REJECTED]: 'Rejected',
  [PharmacyStatus.SUSPENDED]: 'Suspended',
};

export interface PharmacyOwnerSummary {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ManagedPharmacy {
  id: number;
  ownerUserId: number;
  owner: PharmacyOwnerSummary | null;
  pharmacyName: string;
  pharmacyRegistrationNo: string;
  nmraLicenseNumber: string;
  businessEmail: string;
  businessPhone: string;
  description: string | null;
  open24Hours: boolean;
  deliveryAvailable: boolean;
  additionalAddressLine1: string | null;
  additionalAddressLine2: string | null;
  additionalCity: string | null;
  additionalDistrict: string | null;
  additionalPostalCode: string | null;
  latitude: number | null;
  longitude: number | null;
  nmraDocumentUrl: string | null;
  businessRegistrationDocumentUrl: string | null;
  status: PharmacyStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePharmacyPayload {
  ownerUserId: number;
  pharmacyName: string;
  pharmacyRegistrationNo: string;
  nmraLicenseNumber: string;
  businessEmail: string;
  businessPhone: string;
  description?: string;
  open24Hours: boolean;
  deliveryAvailable: boolean;
  additionalAddressLine1?: string;
  additionalAddressLine2?: string;
  additionalCity?: string;
  additionalDistrict?: string;
  additionalPostalCode?: string;
  latitude?: number;
  longitude?: number;
  nmraDocumentUrl?: string;
  businessRegistrationDocumentUrl?: string;
}

export type UpdatePharmacyPayload = Omit<CreatePharmacyPayload, 'ownerUserId'>;

export interface UpdatePharmacyStatusPayload {
  status: PharmacyStatus;
  reason?: string;
}

export interface PharmacyListFilters {
  search: string;
  status: PharmacyStatus | 'all';
}

export type PharmacySortKey = 'created_at' | 'pharmacy_name' | 'status';

export interface PharmacySort {
  key: PharmacySortKey;
  direction: 'asc' | 'desc';
}

export interface PharmacyStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  suspended: number;
  approximate: boolean;
}
