import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-billing-details',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './billing-details.html',
  styleUrl: './billing-details.scss',
})
export class BillingDetailsComponent {
  billingForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.billingForm = this.fb.group({
      businessName: ['MediStock Enterprise LLC', Validators.required],
      billingEmail: ['finance@medistock.com', [Validators.required, Validators.email]],
      taxNumber: ['US123456789', Validators.required],
      billingAddress: [
        '1200 Healthcare Blvd, Suite 400\nNew York, NY 10001\nUnited States',
        Validators.required,
      ],
    });
  }

  onSave(): void {
    if (this.billingForm.valid) {
      console.log('Saved Billing:', this.billingForm.value);
    }
  }

  onCancel(): void {
    this.billingForm.reset();
  }
}
