import { HttpErrorResponse } from '@angular/common/http';

export interface ApiErrorResponse {
    success: false;
    error: {
        code: ApiErrorCode;
        message: string;
        details?: Record<string, string[]>;
        requestId?: string;
    };
}

export type ApiErrorCode =
    | 'UNAUTHORIZED' // 401
    | 'FORBIDDEN' // 403
    | 'NOT_FOUND' // 404
    | 'CONFLICT' // 409
    | 'VALIDATION_ERROR' // 422
    | 'RATE_LIMITED' // 429
    | 'SERVER_ERROR' // 500
    | 'NETWORK_ERROR' // no connectivity
    | 'TIMEOUT' // client-side timeout
    | 'UNKNOWN_ERROR';

export interface AppError {
    code: ApiErrorCode;
    message: string;
    status: number;
    fieldErrors?: Record<string, string[]>;
    requestId?: string;
    cause?: unknown;
}

const STATUS_TO_CODE: Record<number, ApiErrorCode> = {
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    422: 'VALIDATION_ERROR',
    429: 'RATE_LIMITED',
    500: 'SERVER_ERROR',
};

export function toAppError(err: HttpErrorResponse): AppError {

    if (err.status === 0) {
        return {
            code: 'NETWORK_ERROR',
            message: 'Unable to reach the server. Please check your connection.',
            status: 0,
            cause: err,
        };
    }

    const body = err.error as Partial<ApiErrorResponse> | undefined;

    if (body?.error) {
        return {
            code: body.error.code ?? STATUS_TO_CODE[err.status] ?? 'UNKNOWN_ERROR',
            message: body.error.message ?? err.message,
            status: err.status,
            fieldErrors: body.error.details,
            requestId: body.error.requestId,
            cause: err,
        };
    }

    return {
        code: STATUS_TO_CODE[err.status] ?? 'UNKNOWN_ERROR',
        message: err.message || 'An unexpected error occurred.',
        status: err.status,
        cause: err,
    };

}