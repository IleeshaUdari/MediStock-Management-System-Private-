
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { AuthStateService } from '../../../features/auth/services/auth-state.service';
import { AuthService } from '../../../features/auth/services/auth-service';
import { UserAvatarComponent } from '../user-avatar/user-avatar';

interface AdminNavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-admin-sidenav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatIconModule, UserAvatarComponent],
  templateUrl: './admin-sidenav.html',
})
export class AdminSidenavComponent {
  readonly navItems: AdminNavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/admin/dashboard' },
    { label: 'User Management', icon: 'group', route: '/admin/users' },
    { label: 'Roles Management', icon: 'admin_panel_settings', route: '/admin/roles' },
    { label: 'Pharmacy Management', icon: 'local_pharmacy', route: '/admin/pharmacies' },
    { label: 'Inventory', icon: 'inventory_2', route: '/admin/inventory' },
    { label: 'Settings', icon: 'settings', route: '/admin/settings' },
  ];

  constructor(
    readonly authState: AuthStateService,
    private readonly authService: AuthService,
  ) {}

  logout(): void {
    this.authService.logout().subscribe();
  }
}
