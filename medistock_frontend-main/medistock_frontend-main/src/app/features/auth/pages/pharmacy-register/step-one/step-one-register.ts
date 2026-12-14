import { Component , OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {FormBuilder, FormGroup, Validators,ReactiveFormsModule} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { RegistrationWizardService } from '../../../../auth/services/registration-wizard.service';
import { RegisterProgress } from '../../../components/register-progress/register-progress';

@Component({
  selector: 'app-step-one-register',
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
    MatDividerModule,
    MatProgressBarModule
  ],
  templateUrl: './step-one-register.html',
  styleUrl: './step-one-register.scss'
})
export class StepOneRegister implements OnInit {

  hidePassword = true;

  registerForm: FormGroup;

  constructor(private fb: FormBuilder, private router: Router, private readonly wizard: RegistrationWizardService) {

    this.registerForm = this.fb.group({

      firstName: ['', [Validators.required, Validators.minLength(2)]],

      lastName: ['',[ Validators.required, Validators.minLength(2)]],

      email: ['', [ Validators.required, Validators.email]],

      phone: ['', [ Validators.required, Validators.pattern(/^[0-9+\-\s()]{10,15}$/)]],

      nic: ['', Validators.required],

      password: ['', [ Validators.required, Validators.minLength(8)]]

    });

  }

  ngOnInit(): void {

    const saved = this.wizard.draft().stepOne;
    if (saved) {
      this.registerForm.patchValue(saved);
    }

  }


  togglePassword(): void {

    this.hidePassword = !this.hidePassword;

  }

  nextStep(): void {

    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      return;

    }

    console.log(this.registerForm.value);

    this.wizard.saveStepOne(this.registerForm.getRawValue());

    this.router.navigate(['/register/pharmacy/step-two']);

  }

}