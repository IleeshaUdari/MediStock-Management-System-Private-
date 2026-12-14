import { Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import {
  AuthResponseDto,
  CustomerRegisterRequestDto,
  ForgotPasswordRequestDto,
  LoginRequestDto,
  OAuthExchangeRequestDto,
  PharmacyRegisterRequestDto,
  ResetPasswordRequestDto,
} from '../../../core/models/auth-api.model';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  constructor(private readonly api: ApiService) {}

  login(payload: LoginRequestDto) {
    return this.api.post<AuthResponseDto, LoginRequestDto>('/auth/login', payload);
  }

  registerCustomer(payload: CustomerRegisterRequestDto) {
    return this.api.post<AuthResponseDto, CustomerRegisterRequestDto>(
      '/auth/register/customer',
      payload,
    );
  }

  registerPharmacy(payload: PharmacyRegisterRequestDto, files: Record<string, File | null>) {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    Object.entries(files).forEach(([key, file]) => {
      if (file) formData.append(key, file, file.name);
    });

    return this.api.post<AuthResponseDto, FormData>('/auth/register/pharmacy', formData);
  }

  forgotPassword(payload: ForgotPasswordRequestDto) {
    return this.api.post<{ message: string }, ForgotPasswordRequestDto>(
      '/auth/forgot-password',
      payload,
    );
  }

  resetPassword(payload: ResetPasswordRequestDto) {
    return this.api.post<{ message: string }, ResetPasswordRequestDto>(
      '/auth/reset-password',
      payload,
    );
  }

  refresh() {
    return this.api.post<AuthResponseDto, Record<string, never>>('/auth/refresh', {});
  }

  logout() {
    return this.api.post<{ message: string }, Record<string, never>>('/auth/logout', {});
  }

  exchangeOAuthSession(payload: OAuthExchangeRequestDto) {
    return this.api.post<AuthResponseDto, OAuthExchangeRequestDto>('/auth/oauth/exchange', payload);
  }

  verifyEmailOtp(code: string) {
    return this.api.post<{ message: string }, { code: string }>('/auth/verify-email/otp', {
      code,
    });
  }

  resendVerificationEmail() {
    return this.api.post<{ message: string }, Record<string, never>>(
      '/auth/verify-email/resend',
      {},
    );
  }
}
