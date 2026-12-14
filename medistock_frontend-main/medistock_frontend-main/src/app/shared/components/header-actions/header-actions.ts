import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthStateService } from '../../../features/auth/services/auth-state.service';
import { AuthService } from '../../../features/auth/services/auth-service';
import { UserAvatarComponent } from '../user-avatar/user-avatar';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-header-actions',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    UserAvatarComponent,
    MatDividerModule,
    MatMenuModule

  ],
  templateUrl: './header-actions.html'
})
export class HeaderActions {

  constructor(readonly authState: AuthStateService, private readonly authService: AuthService) { }

  logout(): void {
    this.authService.logout().subscribe();
  }

}
