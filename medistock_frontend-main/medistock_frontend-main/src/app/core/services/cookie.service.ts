import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CookieService {

    get(name: string): string | null {

        const match = document.cookie.split('; ').find((row) => row.startsWith(`${encodeURIComponent(name)}=`));

        if (!match) return null;

        return decodeURIComponent(match.split('=').slice(1).join('='));
    }

    getJson<T>(name: string): T | null {

        const raw = this.get(name);

        if (!raw) return null;

        try {

            return JSON.parse(raw) as T;

        } catch {

            return null;

        }
    }

    set(name: string, value: string, expiresInMinutes: number): void {

        const expires = new Date(Date.now() + expiresInMinutes * 60 * 1000).toUTCString();
        const secure = location.protocol === 'https:' ? '; Secure' : '';

        document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Strict${secure}`;
    }

    setJson<T>(name: string, value: T, expiresInMinutes: number): void {

        this.set(name, JSON.stringify(value), expiresInMinutes);

    }

    delete(name: string): void {

        document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Strict`;

    }

}