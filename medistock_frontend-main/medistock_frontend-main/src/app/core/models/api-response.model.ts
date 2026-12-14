export interface ApiResponse<T> {
    success: true;
    data: T;
    message?: string;
    meta?: ApiResponseMeta;
}

export interface ApiResponseMeta {
    page?: number;
    pageSize?: number;
    totalItems?: number;
    totalPages?: number;
    requestId?: string;

}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    meta: ApiResponseMeta & {
        page: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
    };
}

