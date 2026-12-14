import { Injectable, computed, signal } from '@angular/core';

export interface PharmacyAccountInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nic: string;
  password: string;
}

export interface PharmacyDetailsInfo {
  pharmacyName: string;
  companyRegistrationNo: string;
  nmraLicenseNumber: string;
  businessEmail: string;
  businessPhone: string;
  description: string;
  open24Hours: boolean;
  deliveryAvailable: boolean;
  acceptsInsurance: boolean;
}

export interface PharmacyRegisterState {
  account: Partial<PharmacyAccountInfo>;
  details: Partial<PharmacyDetailsInfo>;
  address: Record<string, any>;
  documents: Record<string, any>;
}

const STORAGE_KEY = 'medistock.pharmacy-register.state';
const TOTAL_STEPS = 4;

@Injectable({ providedIn: 'root' })
export class PharmacyRegisterStateService {

  private readonly state = signal<PharmacyRegisterState>(this.loadInitial());

  readonly account = computed(() => this.state().account);
  readonly details = computed(() => this.state().details);
  readonly address = computed(() => this.state().address);
  readonly documents = computed(() => this.state().documents);

  readonly currentStep = signal(1);

  readonly progress = computed(() => Math.round((this.currentStep() / TOTAL_STEPS) * 100));

  setStep(step: number): void {
    this.currentStep.set(step);
  }

  updateAccount(value: Partial<PharmacyAccountInfo>): void {
    this.patch({ account: { ...this.state().account, ...value } });
  }

  updateDetails(value: Partial<PharmacyDetailsInfo>): void {
    this.patch({ details: { ...this.state().details, ...value } });
  }

  updateAddress(value: Record<string, any>): void {
    this.patch({ address: { ...this.state().address, ...value } });
  }

  updateDocuments(value: Record<string, any>): void {
    this.patch({ documents: { ...this.state().documents, ...value } });
  }

  snapshot(): PharmacyRegisterState {
    return this.state();
  }

  reset(): void {
    this.state.set({ account: {}, details: {}, address: {}, documents: {} });
    this.currentStep.set(1);
    sessionStorage.removeItem(STORAGE_KEY);
  }

  private patch(partial: Partial<PharmacyRegisterState>): void {
    const next = { ...this.state(), ...partial };
    this.state.set(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* sessionStorage unavailable, ignore */
    }
  }

  private loadInitial(): PharmacyRegisterState {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      /* ignore parse/storage errors */
    }
    return { account: {}, details: {}, address: {}, documents: {} };
  }
}
