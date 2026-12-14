import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';


import { AuthService } from '../../../../features/auth/services/auth-service';
import { AuthStateService } from '../../../auth/services/auth-state.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatIconModule
  ],
  templateUrl: './login.html'
})
export class LoginComponent {

  readonly form;
  hidePassword = true;

  constructor(private readonly fb: FormBuilder, private readonly authService: AuthService, readonly authState: AuthStateService, private readonly router: Router) {

    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  
  }

    login () : void {
      if(this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.getRawValue();

    this.authService.login(email!, password!).subscribe((user) => {

      if (user) {
        this.router.navigate(['/loading-screen']);
      }

    });
  }

  loginWithGoogle(): void {
    this.authService.loginWithProvider('google');
  }

}
