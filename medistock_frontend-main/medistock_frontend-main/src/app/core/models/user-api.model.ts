export type UserStatusDto = 'active' | 'inactive' | 'suspended' | 'pending';

export type UserRoleIdDto = 1 | 2 | 3;

export interface UserResponseDto {
  id: number;
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  nic_number: string;
  date_of_birth: string | null;
  profile_image_url: string | null;
  status: UserStatusDto;
  role_id?: UserRoleIdDto;
  email_verified_at: string | null;
  is_email_verified: boolean;
  last_login_at: string | null;
  last_login_ip: string | null;
  failed_login_attempts: number;
  locked_until: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface UserListResponseDto {
  success: boolean;
  data: UserResponseDto[];
}

export interface UserCreateRequestDto {
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  nic_number: string;
  date_of_birth: string; // YYYY-MM-DD
  profile_image_url?: string | null;
  password: string;
  role_id: UserRoleIdDto;
}

export interface UserUpdateRequestDto {
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  nic_number: string;
  date_of_birth: string;
  profile_image_url?: string | null;
}

export interface UserPatchRequestDto {
  email?: string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  nic_number?: string;
  date_of_birth?: string;
  profile_image_url?: string | null;
}

export interface UserRolePatchRequestDto {
  role_id: UserRoleIdDto;
}

export interface UserStatusPatchRequestDto {
  status: UserStatusDto;
  reason?: string;
}

export interface UserListQueryDto {
  offset: number;
  limit: number;
  search?: string;
  status?: UserStatusDto;
  role_id?: UserRoleIdDto;
}
