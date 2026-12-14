export interface PharmacyStepOne {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nic: string;
  password: string;
}

export interface PharmacyStepTwo {
  pharmacyName:string;
  pharmacyRegistrationNo:string;
  nmraLicenseNumber:string;
  businessEmail: string;
  businessPhone: string;
  description: string;
  open24Hours: boolean;
  deliveryAvailable: boolean

}

export interface PharmacyStepThree {
  address1: string;
  address2?: string;
  city: string;
  district: string;
  postalCode: string;
  latitude: number;
  longitude: number;
}

export interface PharmacyStepFour {
  nmraDocument: File | null;
  businessRegistrationDocument: File | null;
  termsAccepted: boolean;
  privacyAccepted: boolean;
}

export interface PharmacyRegistrationDraft {
  stepOne?: Omit<PharmacyStepOne, 'password'>;
  stepTwo?: PharmacyStepTwo;
  stepThree?: PharmacyStepThree;
}

export interface PharmacyRegisterRequest extends PharmacyStepOne, PharmacyStepTwo {
  additionalAddress1: string;
  additionalAddress2?: string;
  additionalCity: string;
  additionalDistrict: string;
  additionalPostalCode: string;
  latitude: number;
  longitude: number;
}


