import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule} from '@angular/forms';
import { Router } from '@angular/router';
import { RegisterProgress } from '../../../components/register-progress/register-progress';
import { PharmacyRegisterStateService } from '../../../services/pharmacy-register-state.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCardModule } from '@angular/material/card';
import { RegistrationWizardService } from '../../../../auth/services/registration-wizard.service';

@Component({
  selector: 'app-step-two-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RegisterProgress,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule
  ],
  templateUrl: './step-two-register.html',
  styleUrl: './step-two-register.scss'
})
export class StepTwoRegister implements OnInit {

  detailsForm: FormGroup;

  constructor(private fb: FormBuilder, private router: Router, private registerState: PharmacyRegisterStateService, private wizard: RegistrationWizardService) {
    this.detailsForm = this.fb.group({

      pharmacyName: ['',[Validators.required, Validators.minLength(2)]],

      pharmacyRegistrationNo: ['',[Validators.required,Validators.minLength(2)]],

      nmraLicenseNumber: ['',Validators.required],

      businessEmail: ['',[Validators.required,Validators.email]],

      businessPhone: ['',[Validators.required,Validators.pattern(/^[0-9+\-\s()]{10,15}$/)]],

      description: ['', Validators.maxLength(500)],

      open24Hours: [false],

      deliveryAvailable: [false]

    });
  }

  ngOnInit(): void {

    if (!this.wizard.hasValidSession()) {
      this.router.navigate(['/register/pharmacy/step-one']);
      return;
    }

    const saved = this.wizard.draft().stepTwo;

    if (saved) {
      this.detailsForm.patchValue(saved);
    }

  }

  get f() {
    return this.detailsForm.controls;
  }

  toggleFeature(
    control: 'open24Hours' | 'deliveryAvailable' | 'acceptsInsurance'
  ): void {

    const currentValue = this.detailsForm.get(control)?.value;

    this.detailsForm.get(control)?.setValue(!currentValue);
  }

  previousStep(): void {

    this.registerState.updateDetails(this.detailsForm.value);

    this.router.navigate([
      '/register/pharmacy/step-one'
    ]);

  }

  nextStep(): void {

    if (this.detailsForm.invalid) {

      this.detailsForm.markAllAsTouched();
      return;

    }

    this.registerState.updateDetails(

      this.detailsForm.value

    );

    this.wizard.saveStepTwo(this.detailsForm.getRawValue());

    this.router.navigate(['/register/pharmacy/step-three']);
  }
}