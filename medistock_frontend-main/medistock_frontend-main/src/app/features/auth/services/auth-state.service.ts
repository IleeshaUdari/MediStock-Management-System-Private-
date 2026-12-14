import { Injectable, computed, signal } from '@angular/core';
import { AuthUser } from '../../../core/models/auth-model';
import { AppError } from '../../../core/models/api-error.model';

@Injectable({ providedIn: 'root' })

export class AuthStateService {
  private readonly userSig = signal<AuthUser | null>(null);
  private readonly loadingSig = signal<boolean>(false);
  private readonly errorSig = signal<AppError | null>(null);
  
  
  private readonly restoringSig = signal<boolean>(true);

  readonly user = this.userSig.asReadonly();
  readonly loading = this.loadingSig.asReadonly();
  readonly error = this.errorSig.asReadonly();
  readonly restoring = this.restoringSig.asReadonly();

  readonly isAuthenticated = computed(() => this.userSig() !== null);
  readonly role = computed(() => this.userSig()?.role ?? null);
  readonly isCustomer = computed(() => this.role() === 'customer');
  readonly isPharmacy = computed(() => this.role() === 'pharmacy');
  readonly isAdmin = computed(() => this.role() === 'admin');

  setUser(user: AuthUser | null): void {
    this.userSig.set(user);
  }

  setLoading(loading: boolean): void {
    this.loadingSig.set(loading);
  }

  setError(error: AppError | null): void {
    this.errorSig.set(error);
  }

  setRestoring(restoring: boolean): void {
    this.restoringSig.set(restoring);
  }

  reset(): void {
    this.userSig.set(null);
    this.loadingSig.set(false);
    this.errorSig.set(null);
  }
}
