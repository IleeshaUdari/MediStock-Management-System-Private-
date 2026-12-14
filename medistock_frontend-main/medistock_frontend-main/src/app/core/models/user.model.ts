export enum UserAccountStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING = 'pending',
}

export enum UserRoleId {
  CUSTOMER = 1,
  PHARMACY_OWNER = 2,
  ADMIN = 3,
}

export const USER_ROLE_LABELS: Record<UserRoleId, string> = {
  [UserRoleId.CUSTOMER]: 'Customer',
  [UserRoleId.PHARMACY_OWNER]: 'Pharmacy Owner',
  [UserRoleId.ADMIN]: 'Administrator',
};

export const USER_STATUS_LABELS: Record<UserAccountStatus, string> = {
  [UserAccountStatus.ACTIVE]: 'Active',
  [UserAccountStatus.INACTIVE]: 'Inactive',
  [UserAccountStatus.SUSPENDED]: 'Suspended',
  [UserAccountStatus.PENDING]: 'Pending',
};

export interface ManagedUser {
  id: number;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  fullName: string;
  nicNumber: string;
  dateOfBirth: string | null;
  profileImageUrl: string | null;
  status: UserAccountStatus;
  roleId: UserRoleId | null;
  isEmailVerified: boolean;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateUserPayload {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  nicNumber: string;
  dateOfBirth: string;
  password: string;
  roleId: UserRoleId;
}

export interface UpdateUserPayload {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  nicNumber?: string;
  dateOfBirth?: string;
  roleId?: UserRoleId;
}

export interface UpdateStatusPayload {
  status: UserAccountStatus;
  reason?: string;
}

export interface UserListFilters {
  search: string;
  status: UserAccountStatus | 'all';
  roleId: UserRoleId | 'all';
}

export type UserSortKey = 'created_at' | 'first_name' | 'email' | 'status';

export interface UserSort {
  key: UserSortKey;
  direction: 'asc' | 'desc';
}

export interface UserStats {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  pending: number;
  approximate: boolean;
}
