import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.dev';

declare global {
  interface Window {
    payhere?: {
      onCompleted?: (orderId: string) => void;
      onDismissed?: () => void;
      onError?: (error: string) => void;
      startPayment: (payload: Record<string, unknown>) => void;
    };
  }
}

export interface PayHereCheckoutRequest {
  orderId: string;
  amount: number;
  items: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

@Injectable({ providedIn: 'root' })
export class PayHereService {
  private loadPromise: Promise<void> | null = null;

  load(): Promise<void> {
    if (typeof window !== 'undefined' && window.payhere) {
      return Promise.resolve();
    }

    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');

      script.src = 'https://www.payhere.lk/lib/payhere.js';
      script.async = true;

      script.onload = () => resolve();
      script.onerror = () => {
        this.loadPromise = null;
        reject(new Error('Failed to load the PayHere SDK.'));
      };

      document.head.appendChild(script);
    });

    return this.loadPromise;
  }

  startPayment(request: PayHereCheckoutRequest,
    handlers: {
      onCompleted: (orderId: string) => void;
      onDismissed: () => void;
      onError: (message: string) => void;
    }): void
  {
    if (!window.payhere) {
      handlers.onError('PayHere is not ready yet. Please try again.');
      return;
    }

    window.payhere.onCompleted = (orderId: string) => handlers.onCompleted(orderId);
    window.payhere.onDismissed = () => handlers.onDismissed();
    window.payhere.onError = (error: string) => handlers.onError(error);

    window.payhere.startPayment({
      sandbox: !environment.production,
      merchant_id: environment.payhereMerchantId,
      return_url: undefined,
      cancel_url: undefined,
      notify_url: `${environment.apiBaseUrl}/payments/payhere/notify`,
      order_id: request.orderId,
      items: request.items,
      amount: request.amount.toFixed(2),
      currency: 'LKR',
      hash: '', // TODO: fetch from backend hash-generation endpoint
      first_name: request.firstName,
      last_name: request.lastName,
      email: request.email,
      phone: request.phone,
      address: request.address,
      city: request.city,
      country: 'Sri Lanka',
    });
  }
}
