import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment.dev';
import { ApiResponse } from '../../../core/models/api-response.model';
import { PharmacyCreateRequestDto, PharmacyListQueryDto, PharmacyResponseDto, PharmacyStatusPatchRequestDto, PharmacyUpdateRequestDto } from '../../../core/models/pharmacy-api.model';


@Injectable({ providedIn: 'root' })

export class PharmacyApiService {

  private readonly baseUrl = `${environment.apiBaseUrl}/pharmacies`;

  constructor(private readonly http: HttpClient) {}

  list(query: PharmacyListQueryDto): Observable<ApiResponse<PharmacyResponseDto[]>> {
    let params = new HttpParams().set('offset', query.offset).set('limit', query.limit);

    if (query.search) params = params.set('search', query.search);

    if (query.status) params = params.set('status', query.status);

    return this.http.get<ApiResponse<PharmacyResponseDto[]>>(this.baseUrl, {
      params,
      withCredentials: true,
    });
  }

  getById(pharmacyId: number): Observable<PharmacyResponseDto> {
    return this.http
      .get<ApiResponse<PharmacyResponseDto>>(`${this.baseUrl}/${pharmacyId}`, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  create(payload: PharmacyCreateRequestDto): Observable<PharmacyResponseDto> {
    return this.http
      .post<ApiResponse<PharmacyResponseDto>>(this.baseUrl, payload, { withCredentials: true })
      .pipe(map((res) => res.data));
  }

  update(pharmacyId: number, payload: PharmacyUpdateRequestDto): Observable<PharmacyResponseDto> {
    return this.http
      .put<ApiResponse<PharmacyResponseDto>>(`${this.baseUrl}/${pharmacyId}`, payload, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  updateStatus(pharmacyId: number, payload: PharmacyStatusPatchRequestDto): Observable<PharmacyResponseDto> {
    return this.http
      .patch<ApiResponse<PharmacyResponseDto>>(`${this.baseUrl}/${pharmacyId}/status`, payload, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  delete(pharmacyId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${pharmacyId}`, { withCredentials: true });
  }
}
