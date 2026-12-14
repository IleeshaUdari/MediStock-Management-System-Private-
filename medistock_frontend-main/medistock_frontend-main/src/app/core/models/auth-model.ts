export type UserRole = 'customer' | 'pharmacy' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  phone?: string;
  nic?: string;
  dob?: string;
  emailVerified: boolean;
  pharmacyApproved?: boolean;
  permissions?: string[];
  avatarUrl?: string | null;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  accessTokenExpiresAt: number;
  hasRefreshSession: boolean;
}

export interface AuthSession {
  user: AuthUser;
  tokens: AuthTokens;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CustomerRegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  nic: string;
  dob: string;
}

export type OAuthProvider = 'google' | 'facebook';
