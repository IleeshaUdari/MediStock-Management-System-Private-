import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { Router , RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../../features/auth/services/auth-service';
import { AuthStateService } from '../../../auth/services/auth-state.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatDividerModule,
    RouterLink
],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail {

  otp = [
    new FormControl('', [Validators.required]),
    new FormControl('', [Validators.required]),
    new FormControl('', [Validators.required]),
    new FormControl('', [Validators.required]),
    new FormControl('', [Validators.required]),
    new FormControl('', [Validators.required])
  ];

  constructor(private readonly authService: AuthService, readonly authState: AuthStateService, private readonly router: Router) { }

  verifyCode() {

    console.log("CODE");

    const code = this.otp.map(x => x.value).join('');

    if (code.length !== 6) {
      this.otp.forEach((control) => control.markAsTouched());
      return;
    }

    this.authService.verifyEmailOtp(code).subscribe((verified) => {
      if (verified) {
        this.router.navigate(['/loading-screen']);
      }
    });

  }

  resendCode() {

    this.authService.resendVerificationEmail().subscribe();

  }


}
