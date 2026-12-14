export interface Environment{

    production:boolean;
    apiBaseUrl: string;
    supabase : {
        url: string;
        anonKey: string;
    };
    oauthRedirectUrl: string;
    tokenRefreshLeewayMs: number;
    httpTimeoutMs: number;
    httpRetryCount: number;
    googleMapsApiKey: string;
    payhereMerchantId: string;

}
