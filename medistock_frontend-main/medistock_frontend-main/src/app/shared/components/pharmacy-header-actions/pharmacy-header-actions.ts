
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';

import { AuthStateService } from '../../../features/auth/services/auth-state.service';
import { AuthService } from '../../../features/auth/services/auth-service';
import { UserAvatarComponent } from '../user-avatar/user-avatar';

@Component({
  selector: 'app-pharmacy-header-actions',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule,
    MatDividerModule,
    UserAvatarComponent,
  ],
  templateUrl: './pharmacy-header-actions.html',
})
export class PharmacyActionsComponent {

  readonly unreadNotifications = 3;

  constructor(readonly authState: AuthStateService,private readonly authService: AuthService) {}

  logout(): void {
    this.authService.logout().subscribe();
  }
  
}
