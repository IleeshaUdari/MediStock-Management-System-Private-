import { environment } from '../../environments/environment.dev';

export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  if (/^(https?:|blob:|data:)/i.test(url) || url.startsWith('//')) {
    return url;
  }

  try {
    const apiOrigin = new URL(environment.apiBaseUrl).origin;
    return `${apiOrigin}${url.startsWith('/') ? url : `/${url}`}`;
  } catch {
    return url;
  }
}
