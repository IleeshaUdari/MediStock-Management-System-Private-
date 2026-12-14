
import { PharmacyCreateRequestDto, PharmacyResponseDto, PharmacyStatusPatchRequestDto, PharmacyUpdateRequestDto } from '../../../core/models/pharmacy-api.model';
import { CreatePharmacyPayload, ManagedPharmacy, PharmacyStatus, UpdatePharmacyPayload, UpdatePharmacyStatusPayload, } from '../../../core/models/pharmacy.model';

export function toManagedPharmacy(dto: PharmacyResponseDto): ManagedPharmacy {

  return {
    id: dto.id,
    ownerUserId: dto.owner_user_id,
    owner: dto.owner ? {
          id: dto.owner.id,
          firstName: dto.owner.first_name,
          lastName: dto.owner.last_name,
          email: dto.owner.email,
        } : null,
    pharmacyName: dto.pharmacy_name,
    pharmacyRegistrationNo: dto.pharmacy_registration_no,
    nmraLicenseNumber: dto.nmra_license_number,
    businessEmail: dto.business_email,
    businessPhone: dto.business_phone,
    description: dto.description,
    open24Hours: dto.open_24_hours,
    deliveryAvailable: dto.delivery_available,
    additionalAddressLine1: dto.additional_address_line1,
    additionalAddressLine2: dto.additional_address_line2,
    additionalCity: dto.additional_city,
    additionalDistrict: dto.additional_district,
    additionalPostalCode: dto.additional_postal_code,
    latitude: dto.latitude,
    longitude: dto.longitude,
    nmraDocumentUrl: dto.nmra_document_url,
    businessRegistrationDocumentUrl: dto.business_registration_document_url,
    status: dto.status as PharmacyStatus,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export function toCreatePharmacyRequestDto(payload: CreatePharmacyPayload): PharmacyCreateRequestDto {
  return {
    owner_user_id: payload.ownerUserId,
    pharmacy_name: payload.pharmacyName,
    pharmacy_registration_no: payload.pharmacyRegistrationNo,
    nmra_license_number: payload.nmraLicenseNumber,
    business_email: payload.businessEmail,
    business_phone: payload.businessPhone,
    description: payload.description ?? null,
    open_24_hours: payload.open24Hours,
    delivery_available: payload.deliveryAvailable,
    additional_address_line1: payload.additionalAddressLine1 ?? null,
    additional_address_line2: payload.additionalAddressLine2 ?? null,
    additional_city: payload.additionalCity ?? null,
    additional_district: payload.additionalDistrict ?? null,
    additional_postal_code: payload.additionalPostalCode ?? null,
    latitude: payload.latitude ?? null,
    longitude: payload.longitude ?? null,
    nmra_document_url: payload.nmraDocumentUrl ?? null,
    business_registration_document_url: payload.businessRegistrationDocumentUrl ?? null,
  };
}

export function toUpdatePharmacyRequestDto(payload: UpdatePharmacyPayload): PharmacyUpdateRequestDto {
  return {
    pharmacy_name: payload.pharmacyName,
    pharmacy_registration_no: payload.pharmacyRegistrationNo,
    nmra_license_number: payload.nmraLicenseNumber,
    business_email: payload.businessEmail,
    business_phone: payload.businessPhone,
    description: payload.description ?? null,
    open_24_hours: payload.open24Hours,
    delivery_available: payload.deliveryAvailable,
    additional_address_line1: payload.additionalAddressLine1 ?? null,
    additional_address_line2: payload.additionalAddressLine2 ?? null,
    additional_city: payload.additionalCity ?? null,
    additional_district: payload.additionalDistrict ?? null,
    additional_postal_code: payload.additionalPostalCode ?? null,
    latitude: payload.latitude ?? null,
    longitude: payload.longitude ?? null,
    nmra_document_url: payload.nmraDocumentUrl ?? null,
    business_registration_document_url: payload.businessRegistrationDocumentUrl ?? null,
  };
}

export function toStatusPatchRequestDto(payload: UpdatePharmacyStatusPayload): PharmacyStatusPatchRequestDto {
  return {
    status: payload.status,
    reason: payload.reason,
  };
}
