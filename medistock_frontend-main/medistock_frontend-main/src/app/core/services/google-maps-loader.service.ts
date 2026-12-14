import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.dev';

@Injectable({ providedIn: 'root' })

export class GoogleMapsLoaderService {
  private loadPromise: Promise<void> | null = null;

  load(): Promise<void> {
    if (typeof google !== 'undefined' && google.maps) {
      return Promise.resolve();
    }

    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');

      script.src =
        `https://maps.googleapis.com/maps/api/js?key=${environment.googleMapsApiKey}&libraries=places,geocoding`;
      script.async = true;
      script.defer = true;

      script.onload = () => resolve();
      script.onerror = () => {
        this.loadPromise = null; // allow a retry on next call
        reject(new Error('Failed to load the Google Maps SDK.'));
      };

      document.head.appendChild(script);
    });

    return this.loadPromise;
  }
}
