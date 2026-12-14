import { Injectable, signal } from '@angular/core';
import { environment } from '../../../../environments/environment.dev';

@Injectable({ providedIn: 'root' })
export class TokenService {

  private readonly accessTokenSig = signal<string | null>(null);
  private accessTokenExpiresAt: number | null = null;

  readonly accessToken = this.accessTokenSig.asReadonly();

  setAccessToken(token: string, expiresInSeconds: number): void {
    this.accessTokenSig.set(token);
    this.accessTokenExpiresAt = Date.now() + expiresInSeconds * 1000;
  }

  getAccessToken(): string | null {
    return this.accessTokenSig();
  }

  isExpired(): boolean {
    if (!this.accessTokenExpiresAt) return true;
    return Date.now() >= this.accessTokenExpiresAt;
  }

  isExpiringSoon(): boolean {
    if (!this.accessTokenExpiresAt) return true;
    return Date.now() >= this.accessTokenExpiresAt - environment.tokenRefreshLeewayMs;
  }

  clear(): void {
    this.accessTokenSig.set(null);
    this.accessTokenExpiresAt = null;
  }
}