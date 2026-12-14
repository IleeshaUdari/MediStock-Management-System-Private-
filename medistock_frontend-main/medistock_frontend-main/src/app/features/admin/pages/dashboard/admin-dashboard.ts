import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';

export interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  type: 'pharmacy_signup' | 'customer_suspended' | 'pharmacy_approved' | 'customer_status';
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, MatProgressBarModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
})
export class AdminDashboardComponent implements OnInit {
  isLoading: boolean = false;

  totalUsers: number = 1248;
  activeUsers: number = 1102;
  suspendedUsers: number = 146;

  totalCustomers: number = 918;
  customerGrowth: string = '+5.2% this month';

  totalPharmacies: number = 312;
  pharmacyGrowth: string = '+2.1% this month';

  pendingRegistrations: number = 14;
  recentComplaints: number = 8;

  apiUptimePercentage: number = 99.98;
  databaseLoadPercentage: number = 42;

  recentActivities: ActivityItem[] = [
    {
      id: '1',
      title: 'New pharmacy sign-up: CityCare Pharmacy',
      subtitle: 'Awaiting document verification.',
      time: '2 hrs ago',
      type: 'pharmacy_signup',
    },
    {
      id: '2',
      title: 'Customer account suspended: ID #88392',
      subtitle: 'Reason: Policy violation (Multiple flagged prescriptions).',
      time: '5 hrs ago',
      type: 'customer_suspended',
    },
    {
      id: '3',
      title: 'Pharmacy approved: Wellness First Meds',
      subtitle: 'Completed onboarding and active in network.',
      time: 'Yesterday',
      type: 'pharmacy_approved',
    },
    {
      id: '4',
      title: 'Customer status change: ID #99104',
      subtitle: 'Upgraded to Premium Tier.',
      time: 'Yesterday',
      type: 'customer_status',
    },
  ];

  ngOnInit(): void {
    this.refreshDashboardData();
  }

  refreshDashboardData(): void {
    this.isLoading = true;
    setTimeout(() => {
      this.isLoading = false;
    }, 400);
  }
}
