import { Injectable, signal } from '@angular/core';
import { CookieService } from '../../../core/services/cookie.service';
import { PharmacyRegisterRequest, PharmacyRegistrationDraft, PharmacyStepOne, PharmacyStepThree, PharmacyStepTwo} from '../../../core/models/pharmacy-registration.model';

const DRAFT_COOKIE_KEY = 'medistock.pharmacy_registration.draft';

const DRAFT_TTL_MINUTES = 60;


@Injectable({ providedIn: 'root' })
export class RegistrationWizardService {
  private readonly draftSig = signal<PharmacyRegistrationDraft>(this.readFromCookie());

  private passwordInMemory: string | null = null;

  readonly draft = this.draftSig.asReadonly();

  constructor(private readonly cookies: CookieService) {}

  saveStepOne(value: PharmacyStepOne): void {
    this.passwordInMemory = value.password;
    const { password, ...persistable } = value;
    this.updateDraft({ stepOne: persistable });
  }

  saveStepTwo(value: PharmacyStepTwo): void {
    this.updateDraft({ stepTwo: value });
  }

  saveStepThree(value: PharmacyStepThree): void {
    this.updateDraft({ stepThree: value });
  }

  hasValidSession(): boolean {
    return !!this.draftSig().stepOne && this.passwordInMemory !== null;
  }


  buildFinalPayload(): PharmacyRegisterRequest | null {
    const { stepOne, stepTwo, stepThree } = this.draftSig();

    if (!stepOne || !stepTwo || !stepThree || !this.passwordInMemory) {
      return null;
    }

    return {

      ...stepOne,
      password: this.passwordInMemory,

      pharmacyName: stepTwo.pharmacyName,
      pharmacyRegistrationNo: stepTwo.pharmacyRegistrationNo,
      nmraLicenseNumber: stepTwo.nmraLicenseNumber,
      businessEmail: stepTwo.businessEmail,
      businessPhone: stepTwo.businessPhone,
      description: stepTwo.description,
      open24Hours: stepTwo.open24Hours,
      deliveryAvailable: stepTwo.deliveryAvailable,

      additionalAddress1: stepThree.address1,
      additionalAddress2: stepThree.address2,
      additionalCity: stepThree.city,
      additionalDistrict: stepThree.district,
      additionalPostalCode: stepThree.postalCode,
      latitude: stepThree.latitude,
      longitude: stepThree.longitude,
    };
  }

  clear(): void {
    this.passwordInMemory = null;
    this.draftSig.set({});
    this.cookies.delete(DRAFT_COOKIE_KEY);
  }

  private updateDraft(patch: Partial<PharmacyRegistrationDraft>): void {
    const next = { ...this.draftSig(), ...patch };
    this.draftSig.set(next);
    this.cookies.setJson(DRAFT_COOKIE_KEY, next, DRAFT_TTL_MINUTES);
  }

  private readFromCookie(): PharmacyRegistrationDraft {
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${encodeURIComponent(DRAFT_COOKIE_KEY)}=`));

    if (!match) return {};

    try {
      const raw = decodeURIComponent(match.split('=').slice(1).join('='));
      return JSON.parse(raw) as PharmacyRegistrationDraft;
    } catch {
      return {};
    }
  }
}