import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment.dev';
import { ApiResponse } from '../../../core/models/api-response.model';
import {
  UserCreateRequestDto,
  UserListResponseDto,
  UserListQueryDto,
  UserPatchRequestDto,
  UserResponseDto,
  UserRolePatchRequestDto,
  UserStatusPatchRequestDto,
  UserUpdateRequestDto,
} from '../../../core/models/user-api.model';

@Injectable({ providedIn: 'root' })
export class UserApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/users`;

  constructor(private readonly http: HttpClient) {}

  list(query: UserListQueryDto): Observable<UserListResponseDto> {
    let params = new HttpParams().set('offset', query.offset).set('limit', query.limit);

    if (query.search) params = params.set('search', query.search);

    if (query.status) params = params.set('status', query.status);

    if (query.role_id) params = params.set('role_id', query.role_id);

    return this.http.get<UserListResponseDto>(this.baseUrl, { params, withCredentials: true });
  }

  getById(userId: number): Observable<UserResponseDto> {
    return this.http
      .get<ApiResponse<UserResponseDto>>(`${this.baseUrl}/${userId}`, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  create(payload: UserCreateRequestDto): Observable<UserResponseDto> {
    return this.http
      .post<ApiResponse<UserResponseDto>>(this.baseUrl, payload, { withCredentials: true })
      .pipe(map((res) => res.data));
  }

  update(userId: number, payload: UserUpdateRequestDto): Observable<UserResponseDto> {
    return this.http
      .put<ApiResponse<UserResponseDto>>(`${this.baseUrl}/${userId}`, payload, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  patch(userId: number, payload: UserPatchRequestDto): Observable<UserResponseDto> {
    return this.http
      .patch<ApiResponse<UserResponseDto>>(`${this.baseUrl}/${userId}`, payload, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  updateRole(userId: number, payload: UserRolePatchRequestDto): Observable<UserResponseDto> {
    return this.http
      .patch<ApiResponse<UserResponseDto>>(`${this.baseUrl}/${userId}/role`, payload, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  updateStatus(userId: number, payload: UserStatusPatchRequestDto): Observable<UserResponseDto> {
    return this.http
      .patch<ApiResponse<UserResponseDto>>(`${this.baseUrl}/${userId}/status`, payload, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  delete(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${userId}`, { withCredentials: true });
  }
}
