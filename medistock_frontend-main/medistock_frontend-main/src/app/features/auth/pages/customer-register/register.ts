import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule,AbstractControl,ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../../features/auth/services/auth-service';
import { AuthStateService } from '../../../auth/services/auth-state.service';

function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword ? { passwordMismatch: true } : null;
}


@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatSelectModule,
    MatDividerModule,
    MatDatepickerModule,
    MatNativeDateModule
    
  ],
  templateUrl: './register.html',
})
export class RegisterComponent {

  hidePassword = true;
  hideConfirmPassword = true;

  registerForm: FormGroup;

  constructor(private fb: FormBuilder, private readonly authService: AuthService, readonly authState: AuthStateService, private readonly router: Router) {

    this.registerForm = this.fb.group({

      firstName: ['', Validators.required],

      lastName: ['', Validators.required],

      email: ['', [
        Validators.required,
        Validators.email
      ]],

      phone: ['', Validators.required],

      nic: ['', Validators.required],

      dob: ['', Validators.required],

      password: ['', [
        Validators.required,
        Validators.minLength(8)
      ]],

      confirmPassword: ['', Validators.required],

      agreeToTerms: [false, Validators.requiredTrue]

    }, { validators: passwordsMatchValidator });

  }

  register(): void {

    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      return;

    }

    const { firstName, lastName, email, phone, dob, nic, password } = this.registerForm.getRawValue();

    console.log(this.registerForm.value);

    this.authService.registerCustomer({ firstName, lastName, email, phone, password, dob, nic}).subscribe((user) => {

      if (user) {
        this.router.navigate(['/verify-email']);
      }

    });

  }

  registerWithGoogle(): void {
      this.authService.loginWithProvider('google');
  }

}
