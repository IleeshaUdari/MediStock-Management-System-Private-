import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

export interface FeatureCard {
  icon: string;
  title: string;
  description: string;
}

export interface WorkflowStep {
  stepNumber: number;
  title: string;
  description: string;
}

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatCardModule],
  templateUrl: './about-us.html',
  styleUrl: './about-us.scss',
})

export class AboutUsComponent implements OnInit {

  features: FeatureCard[] = [
    {
      icon: 'verified_user',
      title: 'Trusted Pharmacies',
      description: 'Every pharmacy on our platform is rigorously vetted and fully licensed.',
    },
    {
      icon: 'shopping_bag',
      title: 'Convenient Ordering',
      description: 'Seamless digital interface for quick reordering and bulk procurement.',
    },
    {
      icon: 'assignment_turned_in',
      title: 'Prescription Support',
      description: 'Secure digital prescription upload and pharmacist verification.',
    },
    {
      icon: 'payments',
      title: 'Flexible Payment',
      description: 'Multiple secure payment gateways and invoice management for enterprises.',
    },
  ];

  workflowSteps: WorkflowStep[] = [
    {
      stepNumber: 1,
      title: 'Search & Select',
      description: 'Find specific medications or browse categories.',
    },
    {
      stepNumber: 2,
      title: 'Upload Prescription',
      description: 'Securely attach valid prescriptions for restricted items.',
    },
    {
      stepNumber: 3,
      title: 'Checkout',
      description: 'Review order and process secure payment.',
    },
    {
      stepNumber: 4,
      title: 'Delivery',
      description: 'Fast, reliable delivery via specialized couriers.',
    },
  ];

  ngOnInit(): void {}
}
