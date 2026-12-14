import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, of, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthApiService } from './auth-api.service';
import { TokenService } from '../services/token-service';
import { AuthStateService } from './auth-state.service';
import { SupabaseClientService } from '../../../core/services/supabase-client.service';
import { AuthResponseDto, UserDto } from '../../../core/models/auth-api.model';
import { AuthUser, CustomerRegisterRequest, OAuthProvider } from '../../../core/models/auth-model';
import { PharmacyRegisterRequest, PharmacyStepFour } from '../../../core/models/pharmacy-registration.model';
import { environment } from '../../../../environments/environment.dev';
import { AppError, toAppError } from '../../../core/models/api-error.model';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AuthService {

  constructor(
    private readonly authApi: AuthApiService,
    private readonly tokenService: TokenService,
    private readonly authState: AuthStateService,
    private readonly supabase: SupabaseClientService,
    private readonly router: Router,
  ) { }

  login(email: string, password: string): Observable<AuthUser | null> {

    this.authState.setLoading(true);
    this.authState.setError(null);

    return this.authApi.login({ email, password }).pipe(

      tap((res) => this.applyAuthResponse(res)),
      map((res) => res && this.toAuthUser(res.user)),
      catchError((err: HttpErrorResponse) => this.handleAuthError(err)),

    );

  }

  registerCustomer(payload: CustomerRegisterRequest): Observable<AuthUser | null> {

    this.authState.setLoading(true);
    this.authState.setError(null);

    const d = new Date(payload.dob);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    const formattedDob = `${year}-${month}-${day}T00:00:00.000Z`;

    return this.authApi.registerCustomer({

      first_name: payload.firstName,
      last_name: payload.lastName,
      email: payload.email,
      password: payload.password,
      phone: payload.phone,
      nic: payload.nic,
      dob: formattedDob

    })
      .pipe(
        tap((res) => this.applyAuthResponse(res)),
        map((res) => res && this.toAuthUser(res.user)),
        catchError((err: HttpErrorResponse) => this.handleAuthError(err)),
      );
  }

  registerPharmacy(payload: PharmacyRegisterRequest, files: PharmacyStepFour): Observable<AuthUser | null> {

    this.authState.setLoading(true);
    this.authState.setError(null);

    return this.authApi.registerPharmacy(
      {
        first_name: payload.firstName,
        last_name: payload.lastName,
        email: payload.email,
        password: payload.password,
        phone: payload.phone,
        nic: payload.nic,
        pharmacy_name: payload.pharmacyName,
        pharmacy_registration_no: payload.pharmacyRegistrationNo,
        nmra_license_number: payload.nmraLicenseNumber,
        business_email: payload.businessEmail,
        business_phone: payload.businessPhone,
        description: payload.description,
        open_24_hours: payload.open24Hours,
        delivery_available: payload.deliveryAvailable,
        additional_address_line1: payload.additionalAddress1,
        additional_address_line2: payload.additionalAddress2,
        additional_city: payload.additionalCity,
        additional_district: payload.additionalDistrict,
        additional_postal_code: payload.additionalPostalCode,
        latitude: payload.latitude,
        longitude: payload.longitude,
      },
      {
        nmra_document: files.nmraDocument,
        business_registration_document: files.businessRegistrationDocument,
      },
    )
      .pipe(
        tap((res) => this.applyAuthResponse(res)),
        map((res) => res && this.toAuthUser(res.user)),
        catchError((err: HttpErrorResponse) => this.handleAuthError(err)),
      );
  }

  forgotPassword(email: string): Observable<{ message: string } | null> {

    this.authState.setLoading(true);

    return this.authApi.forgotPassword({ email }).pipe(
      tap(() => this.authState.setLoading(false)),
      catchError((err: HttpErrorResponse) => this.handleAuthError(err)),
    );

  }

  resetPassword(token: string, newPassword: string): Observable<{ message: string } | null> {
    this.authState.setLoading(true);
    return this.authApi.resetPassword({ token, new_password: newPassword }).pipe(
      tap(() => this.authState.setLoading(false)),
      catchError((err: HttpErrorResponse) => this.handleAuthError(err)),
    );
  }

  verifyEmailOtp(code: string): Observable<boolean> {
    this.authState.setLoading(true);
    this.authState.setError(null);

    return this.authApi.verifyEmailOtp(code).pipe(
      tap(() => {
        this.authState.setLoading(false);
        const current = this.authState.user();
        if (current) {
          this.authState.setUser({ ...current, emailVerified: true });
        }
      }),
      map(() => true),
      catchError((err: HttpErrorResponse) => {
        this.handleAuthError(err);
        return of(false);
      }),
    );
  }

  resendVerificationEmail(): Observable<boolean> {
    return this.authApi.resendVerificationEmail().pipe(
      map(() => true),
      catchError((err: HttpErrorResponse) => {
        this.handleAuthError(err);
        return of(false);
      }),
    );
  }

  applyUpdatedUser(dto: UserDto): void {
    this.authState.setUser(this.toAuthUser(dto));
  }

  restoreSession(): Observable<boolean> {
    this.authState.setRestoring(true);

    return this.authApi.refresh().pipe(
      tap((res) => this.applyAuthResponse(res)),
      map(() => true),
      tap(() => this.authState.setRestoring(false)),
      catchError(() => {
        this.tokenService.clear();
        this.authState.setUser(null);
        this.authState.setRestoring(false);
        return of(false);
      }),
    );
  }

  refreshToken(): Observable<string | null> {
    return this.authApi.refresh().pipe(
      tap((res) => this.applyAuthResponse(res)),
      map((res) => res?.access_token ?? null),
      catchError(() => {
        this.forceLogout();
        return of(null);
      }),
    );
  }

  logout(): Observable<void> {
    return this.authApi.logout().pipe(
      tap(() => this.forceLogout()),
      map(() => undefined),
      catchError(() => {
        this.forceLogout();
        return of(undefined);
      }),
    );
  }

  private forceLogout(): void {
    this.tokenService.clear();
    this.authState.reset();
    this.router.navigate(['/login']);
  }

  async loginWithProvider(provider: OAuthProvider): Promise<void> {
    sessionStorage.setItem('medistock.oauth.provider', provider);
    await this.supabase.client.auth.signInWithOAuth({
      provider,
      options: { redirectTo: environment.oauthRedirectUrl },
    });
  }

  handleOAuthCallback(provider: OAuthProvider): Observable<AuthUser | null> {
    this.authState.setLoading(true);

    return new Observable<AuthUser | null>((subscriber) => {
      this.supabase.client.auth.getSession().then(({ data, error }) => {
        if (error || !data.session) {
          subscriber.next(null);
          subscriber.complete();
          return;
        }

        this.authApi.exchangeOAuthSession({
          provider,
          supabase_access_token: data.session.access_token,
        })
          .subscribe({
            next: (res) => {
              this.applyAuthResponse(res);
              subscriber.next(this.toAuthUser(res.user));
              subscriber.complete();
            },
            error: (err: HttpErrorResponse) => {
              this.authState.setError(toAppError(err));
              this.authState.setLoading(false);
              subscriber.next(null);
              subscriber.complete();
            },
          });
      });
    });
  }



  private applyAuthResponse(res: AuthResponseDto): void {
    this.tokenService.setAccessToken(res.access_token, res.expires_in);
    this.authState.setUser(this.toAuthUser(res.user));
    this.authState.setLoading(false);
  }

  private toAuthUser(dto: UserDto): AuthUser {
    return {
      id: dto.id,
      email: dto.email,
      role: dto.role,
      firstName: dto.first_name,
      lastName: dto.last_name,
      phone: dto.phone ?? undefined,
      nic: dto.nic_number ?? undefined,
      dob: dto.date_of_birth ?? undefined,
      emailVerified: dto.email_verified,
      pharmacyApproved: dto.pharmacy_approved,
      permissions: dto.permissions,
      avatarUrl: dto.avatar_url,
      createdAt: dto.created_at,
    };
  }

  private handleAuthError(err: HttpErrorResponse): Observable<null> {
    const appError: AppError = toAppError(err);
    this.authState.setError(appError);
    this.authState.setLoading(false);
    return of(null);
  }
}
