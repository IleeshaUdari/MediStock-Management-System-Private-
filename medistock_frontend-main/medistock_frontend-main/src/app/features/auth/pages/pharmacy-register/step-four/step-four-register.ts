import { Component , OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule,Validators} from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { RegisterProgress } from '../../../components/register-progress/register-progress';
import { RegistrationWizardService } from '../../../../auth/services/registration-wizard.service';
import { AuthService } from '../../../services/auth-service';
import { AuthStateService } from '../../../services/auth-state.service';


@Component({
  selector: 'app-step-four-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RegisterProgress,
    MatCardModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDividerModule,
    MatProgressBarModule,
    MatIconModule
  ],
  templateUrl: './step-four-register.html',
  styleUrl: './step-four-register.scss'
})
export class StepFourRegister implements OnInit {

  nmraFileName = '';
  businessFileName = '';

  documentForm: FormGroup;

  constructor(private fb: FormBuilder,private router: Router, private readonly wizard: RegistrationWizardService, private readonly authService: AuthService, readonly authState: AuthStateService) {

    this.documentForm = this.fb.group({

      nmra: [null, Validators.required],

      businessRegistration: [null, Validators.required],

      terms: [false, Validators.requiredTrue],

      privacy: [false, Validators.requiredTrue]

    });

  }

  ngOnInit(): void {

    if (!this.wizard.hasValidSession()) {
      this.router.navigate(['/register/pharmacy/step-one']);
    }

  }

  onFileSelected(event: Event,type: 'nmra' | 'business'): void {

    const input = event.target as HTMLInputElement;

    if (!input.files?.length) {
      return;
    }

    const file = input.files[0];

    if (type === 'nmra') {

      this.nmraFileName = file.name;

      this.documentForm.patchValue({

        nmra: file

      });

    } else {

      this.businessFileName = file.name;

      this.documentForm.patchValue({

        businessRegistration: file

      });

    }

  }

  previousStep(): void {

    this.router.navigate(['/register/pharmacy/step-three']);

  }

  submitApplication(): void {

    if (this.documentForm.invalid) {

      this.documentForm.markAllAsTouched();

      return;

    }

    const payload = this.wizard.buildFinalPayload();

    if (!payload) {

      this.router.navigate(['/register/pharmacy/step-one']);

      return;

    }

    const { nmra, businessRegistration, terms, privacy } = this.documentForm.getRawValue();

    this.authService.registerPharmacy(payload, {

        nmraDocument: nmra,
        businessRegistrationDocument: businessRegistration,
        termsAccepted: terms,
        privacyAccepted: privacy,

      }).subscribe((user) => {

        if (user) {
          this.wizard.clear();
          this.router.navigate(['/verify-email']);
        }

      });

  }

}
