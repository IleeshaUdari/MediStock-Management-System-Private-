import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { PharmacyProfileComponent } from '../../components/pharmacy-profile/pharmacy-profile';
import { OperatingHoursComponent } from '../../components/operating-hours/operating-hours';
import { BillingDetailsComponent } from '../../components/billing-details/billing-details';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    PharmacyProfileComponent,
    OperatingHoursComponent,
    BillingDetailsComponent,
  ],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class SettingsComponent {
  activeTab: 'profile' | 'operating-hours' | 'billing-details' = 'profile';

  setActiveTab(tab: 'profile' | 'operating-hours' | 'billing-details'): void {
    this.activeTab = tab;
  }
}
