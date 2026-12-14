import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, ValidationErrors, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../../features/auth/services/auth-service';
import { AuthStateService } from '../../../auth/services/auth-state.service';

function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword
    ? { passwordMismatch: true }
    : null;
}


@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './reset-password.html'
})
export class ResetPasswordComponent {

  hidePassword = true;

  hideConfirmPassword = true;

  resetPasswordForm: FormGroup;

  resetComplete = false;

  private token = '';

  constructor(private fb: FormBuilder, private readonly authService: AuthService, readonly authState: AuthStateService, private readonly route: ActivatedRoute, private readonly router: Router) {

    this.resetPasswordForm = this.fb.group({

      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern('^(?=.*[A-Za-z])(?=.*\\d).+$')
        ]
      ],

      confirmPassword: ['', Validators.required]

    }, { validators: passwordsMatchValidator });

  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
  }

  get passwordValue(): string {
    return this.resetPasswordForm.get('password')?.value || '';
  }

  get hasMinLength(): boolean {
    return this.passwordValue.length >= 8;
  }

  get hasCapitalLetter(): boolean {
    return /[A-Z]/.test(this.passwordValue);
  }

  get hasSpecialCharacter(): boolean {
    return /[^A-Za-z0-9]/.test(this.passwordValue);
  }

  resetPassword(): void {

    if (this.resetPasswordForm.invalid) {

      this.resetPasswordForm.markAllAsTouched();

      return;

    }

    const { password } = this.resetPasswordForm.getRawValue();

    this.authService.resetPassword(this.token, password).subscribe((res) => {
      if (res) {
        this.resetComplete = true;
        setTimeout(() => this.router.navigate(['/login']), 5000);
      }
    });

  }

}