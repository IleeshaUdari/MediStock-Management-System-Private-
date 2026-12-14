export type PharmacyStatusDto = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface PharmacyOwnerSummaryDto {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
}

export interface PharmacyResponseDto {
  id: number;
  owner_user_id: number;
  owner: PharmacyOwnerSummaryDto | null;
  pharmacy_name: string;
  pharmacy_registration_no: string;
  nmra_license_number: string;
  business_email: string;
  business_phone: string;
  description: string | null;
  open_24_hours: boolean;
  delivery_available: boolean;
  additional_address_line1: string | null;
  additional_address_line2: string | null;
  additional_city: string | null;
  additional_district: string | null;
  additional_postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
  nmra_document_url: string | null;
  business_registration_document_url: string | null;
  status: PharmacyStatusDto;
  created_at: string;
  updated_at: string;
}

export interface PharmacyCreateRequestDto {
  owner_user_id: number;
  pharmacy_name: string;
  pharmacy_registration_no: string;
  nmra_license_number: string;
  business_email: string;
  business_phone: string;
  description?: string | null;
  open_24_hours: boolean;
  delivery_available: boolean;
  additional_address_line1?: string | null;
  additional_address_line2?: string | null;
  additional_city?: string | null;
  additional_district?: string | null;
  additional_postal_code?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  nmra_document_url?: string | null;
  business_registration_document_url?: string | null;
}

export type PharmacyUpdateRequestDto = Omit<PharmacyCreateRequestDto, 'owner_user_id'>;

export interface PharmacyStatusPatchRequestDto {
  status: PharmacyStatusDto;
  reason?: string;
}

export interface PharmacyListQueryDto {
  offset: number;
  limit: number;
  search?: string;
  status?: PharmacyStatusDto;
}
