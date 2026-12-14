import {
  UserCreateRequestDto,
  UserPatchRequestDto,
  UserResponseDto,
  UserRoleIdDto,
  UserStatusPatchRequestDto,
} from '../../../core/models/user-api.model';
import {
  CreateUserPayload,
  ManagedUser,
  UpdateStatusPayload,
  UpdateUserPayload,
  UserAccountStatus,
  UserRoleId,
} from '../../../core/models/user.model';

export function toManagedUser(dto: UserResponseDto, knownRoleId?: UserRoleId): ManagedUser {
  const roleId = dto.role_id ?? knownRoleId ?? null;

  return {
    id: dto.id,
    email: dto.email,
    phone: dto.phone,
    firstName: dto.first_name,
    lastName: dto.last_name,
    fullName: `${dto.first_name} ${dto.last_name}`.trim(),
    nicNumber: dto.nic_number,
    dateOfBirth: dto.date_of_birth,
    profileImageUrl: dto.profile_image_url,
    status: dto.status as UserAccountStatus,
    roleId: (roleId as UserRoleId) ?? null,
    isEmailVerified: dto.is_email_verified,
    emailVerifiedAt: dto.email_verified_at,
    lastLoginAt: dto.last_login_at,
    lastLoginIp: dto.last_login_ip,
    failedLoginAttempts: dto.failed_login_attempts,
    lockedUntil: dto.locked_until,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
    deletedAt: dto.deleted_at,
  };
}

export function toCreateUserRequestDto(payload: CreateUserPayload): UserCreateRequestDto {
  return {
    email: payload.email,
    phone: payload.phone,
    first_name: payload.firstName,
    last_name: payload.lastName,
    nic_number: payload.nicNumber,
    date_of_birth: payload.dateOfBirth,
    password: payload.password,
    role_id: payload.roleId as UserRoleIdDto,
  };
}

export function toStatusPatchRequestDto(payload: UpdateStatusPayload): UserStatusPatchRequestDto {
  return {
    status: payload.status,
    reason: payload.reason,
  };
}

export function toPatchUserRequestDto(payload: UpdateUserPayload): UserPatchRequestDto {
  const dto: UserPatchRequestDto = {};

  if (payload.email !== undefined) dto.email = payload.email;
  if (payload.phone !== undefined) dto.phone = payload.phone;
  if (payload.firstName !== undefined) dto.first_name = payload.firstName;
  if (payload.lastName !== undefined) dto.last_name = payload.lastName;
  if (payload.nicNumber !== undefined) dto.nic_number = payload.nicNumber;
  if (payload.dateOfBirth !== undefined) dto.date_of_birth = payload.dateOfBirth;

  return dto;
}
