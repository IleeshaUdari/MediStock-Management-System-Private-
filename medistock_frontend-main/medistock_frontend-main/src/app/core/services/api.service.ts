import { Injectable } from '@angular/core';
import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, retry, timeout } from 'rxjs/operators';
import { environment } from '../../../environments/environment.dev';
import { ApiResponse, PaginatedResponse } from '../models/api-response.model';

export interface ApiRequestOptions {
    params?: HttpParams | Record<string, string | number | boolean>;
    context?: HttpContext;
    timeoutMs?: number;
    retryOnFailure?: boolean;
}


@Injectable({ providedIn: 'root' })

export class ApiService {
    private readonly baseUrl = environment.apiBaseUrl;

    constructor(private readonly http: HttpClient) { }

    get<T>(path: string, options?: ApiRequestOptions): Observable<T> {

        const request$: Observable<ApiResponse<T>> = this.http.get<ApiResponse<T>>(this.url(path), this.buildRequestInit(options),);

        return request$.pipe(
            timeout(
                { each: options?.timeoutMs ?? environment.httpTimeoutMs }
            ),
            retry(options?.retryOnFailure === false ? 0 : environment.httpRetryCount),
            map((res: ApiResponse<T>) => res.data),
        );

    }

    getPaginated<T>(path: string, options?: ApiRequestOptions): Observable<PaginatedResponse<T>> {

        const request$: Observable<PaginatedResponse<T>> = this.http.get<PaginatedResponse<T>>(this.url(path),  this.buildRequestInit(options),);

        return request$.pipe(timeout({ each: options?.timeoutMs ?? environment.httpTimeoutMs }))
    }

    post<TResponse, TBody = unknown>( path: string, body: TBody,options?: ApiRequestOptions): Observable<TResponse> {

        const request$: Observable<ApiResponse<TResponse>> = this.http.post<ApiResponse<TResponse>>(this.url(path), body,  this.buildRequestInit(options));

        return request$.pipe(
            timeout({ each: options?.timeoutMs ?? environment.httpTimeoutMs }),
            map((res: ApiResponse<TResponse>) => res.data),
        );
    }

    put<TResponse, TBody = unknown>(path: string,body: TBody,options?: ApiRequestOptions): Observable<TResponse> {

        const request$: Observable<ApiResponse<TResponse>> = this.http.put<ApiResponse<TResponse>>(
            this.url(path),
            body,
            this.buildRequestInit(options),
        );

        return request$.pipe(
            timeout({ each: options?.timeoutMs ?? environment.httpTimeoutMs }),
            map((res: ApiResponse<TResponse>) => res.data),
        );

    }

    patch<TResponse, TBody = unknown>(path: string, body: TBody, options?: ApiRequestOptions): Observable<TResponse> {

        const request$: Observable<ApiResponse<TResponse>> = this.http.patch<ApiResponse<TResponse>>(
            this.url(path),
            body,
            this.buildRequestInit(options),
        );

        return request$.pipe(
            timeout({ each: options?.timeoutMs ?? environment.httpTimeoutMs }),
            map((res: ApiResponse<TResponse>) => res.data),
        );

    }

    delete<TResponse = void>(path: string, options?: ApiRequestOptions): Observable<TResponse> {
        const request$: Observable<ApiResponse<TResponse>> = this.http.delete<ApiResponse<TResponse>>(
            this.url(path),
            this.buildRequestInit(options),
        );

        return request$.pipe(
            timeout({ each: options?.timeoutMs ?? environment.httpTimeoutMs }),
            map((res: ApiResponse<TResponse>) => res.data),
        );
    }

    private url(path: string): string {
        return path.startsWith('http') ? path : `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    }

    private buildRequestInit(options?: ApiRequestOptions) {
        let params: HttpParams | undefined;

        if (options?.params instanceof HttpParams) {
            params = options.params;
        } else if (options?.params) {
            params = Object.entries(options.params).reduce(
                (acc, [key, value]) => acc.set(key, String(value)),
                new HttpParams(),
            );
        }

        return {
            params,
            context: options?.context,
            withCredentials: true, 
        };
    }
}

