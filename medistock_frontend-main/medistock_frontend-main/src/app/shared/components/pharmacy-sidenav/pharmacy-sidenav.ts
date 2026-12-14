import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthStateService } from '../../../features/auth/services/auth-state.service';
import { AuthService } from '../../../features/auth/services/auth-service';
import { UserAvatarComponent } from '../user-avatar/user-avatar';

interface PharmacyNavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-pharmacy-sidenav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatIconModule, UserAvatarComponent],
  templateUrl: './pharmacy-sidenav.html',
})
export class PharmacySideNav {
  readonly navItems: PharmacyNavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/pharmacy/dashboard' },
    { label: 'Products', icon: 'medication', route: '/pharmacy/medicine' },
    { label: 'Inventory', icon: 'inventory_2', route: '/pharmacy/inventory' },
    { label: 'Orders', icon: 'shopping_cart', route: '/pharmacy/orders' },
    { label: 'Sales', icon: 'point_of_sale', route: '/pharmacy/sales' },
    { label: 'Settings', icon: 'settings', route: '/pharmacy/settings' },
  ];

  constructor(
    readonly authState: AuthStateService,
    private readonly authService: AuthService,
  ) {}

  logout(): void {
    this.authService.logout().subscribe();
  }
}
