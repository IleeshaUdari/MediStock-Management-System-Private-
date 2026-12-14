import { UserRole } from '../models/auth-model';

export interface UserDto {
  id: string;
  email: string;
  role: UserRole;
  first_name?: string;
  last_name?: string;
  phone?: string | null;
  nic_number?: string | null;
  date_of_birth?: string | null;
  email_verified: boolean;
  pharmacy_approved?: boolean;
  permissions?: string[];
  avatar_url?: string | null;
  created_at: string;
}


export interface AuthResponseDto {
  user: UserDto;
  access_token: string;
  expires_in: number;
  has_refresh_session: boolean;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface CustomerRegisterRequestDto {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone?: string;
  nic: string;
  dob: string;

}

export interface ForgotPasswordRequestDto {
  email: string;
}

export interface ResetPasswordRequestDto {
  token: string;
  new_password: string;
}

export interface VerifyEmailOtpRequestDto {
  code: string;
}
export interface OAuthExchangeRequestDto {
  provider: 'google' | 'facebook';
  supabase_access_token: string;
}

export interface PharmacyRegisterRequestDto {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone: string;
  nic: string;
  pharmacy_name: string;
  pharmacy_registration_no: string;
  nmra_license_number: string;
  business_email: string;
  business_phone: string;
  description: string;
  open_24_hours: boolean;
  delivery_available: boolean;
  additional_address_line1?: string;
  additional_address_line2?: string;
  additional_city?: string;
  additional_district?: string;
  additional_postal_code?: string;
  latitude: number;
  longitude: number;

}

