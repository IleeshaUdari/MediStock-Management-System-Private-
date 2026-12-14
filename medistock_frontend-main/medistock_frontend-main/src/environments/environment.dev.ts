import type { Environment } from "./environment.model";
export type { Environment } from "./environment.model";

export const environment: Environment = {

    production: false,
    apiBaseUrl: 'http://localhost:8000/api/v1',
    supabase: {
        url: 'https://YOUR-PROJECT-REF.supabase.co',
        anonKey: 'YOUR-SUPABASE-ANON-PUBLIC-KEY',
    },

    oauthRedirectUrl: 'http://localhost:4200/auth/callback',
    tokenRefreshLeewayMs: 60_000,
    httpTimeoutMs: 30_000,
    httpRetryCount: 1,

}