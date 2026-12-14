import { Component, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth-service';
import { OAuthProvider } from '../../../../core/models/auth-model';

const OAUTH_PROVIDER_STORAGE_KEY = 'medistock.oauth.provider';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './oauth-callback.html',
})

export class OAuthCallback implements OnInit {

  failed = false;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    const provider = (sessionStorage.getItem(OAUTH_PROVIDER_STORAGE_KEY) as OAuthProvider) ?? 'google';
    sessionStorage.removeItem(OAUTH_PROVIDER_STORAGE_KEY);

    this.authService.handleOAuthCallback(provider).subscribe((user) => {
      if (user) {
        this.router.navigate(['/home']);
      } else {
        this.failed = true;
        this.router.navigate(['/login'])
      }
    });
  }
}

export { OAUTH_PROVIDER_STORAGE_KEY };