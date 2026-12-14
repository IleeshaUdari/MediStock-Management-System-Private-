import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ContactApiService } from '../../services/contact-api.service';
import { toAppError } from '../../../../core/models/api-error.model';

export interface ContactInfoItem {
  icon: string;
  label: string;
  value: string;
}

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatFormFieldModule,
  ],
  templateUrl: './contact-us.html',
  styleUrl: './contact-us.scss',
})
export class ContactUsComponent implements OnInit {

  contactForm!: FormGroup;
  isSubmitting = false;
  submitSuccess = false;
  submitError: string | null = null;

  contactDetails: ContactInfoItem[] = [
    {
      icon: 'email',
      label: 'Email',
      value: 'support@medistock.com',
    },
    {
      icon: 'phone',
      label: 'Phone',
      value: '+94 XX XXX XXXX',
    },
    {
      icon: 'location_on',
      label: 'Address',
      value: 'MediStock, Sri Lanka',
    },
    {
      icon: 'schedule',
      label: 'Support Hours',
      value: 'Mon-Fri 9:00 AM - 5:00 PM',
    },
  ];

  subjects: string[] = [
    'General Inquiry',
    'Order Status & Tracking',
    'Prescription Verification',
    'Enterprise Procurement',
    'Technical Support',
    'Billing & Invoices',
  ];

  constructor( private fb: FormBuilder, private contactApiService: ContactApiService) {}

  ngOnInit(): void {
    this.contactForm = this.fb.group({
      fullName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      subject: ['', [Validators.required]],
      message: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  onSubmit(): void {

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitSuccess = false;
    this.submitError = null;

    const { fullName, email, phone, subject, message } = this.contactForm.value;

    this.contactApiService.sendMessage({
        full_name: fullName,
        email,
        phone: phone || null,
        subject,
        message,
      }).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.submitSuccess = true;
          this.contactForm.reset();
        },
        error: (err: HttpErrorResponse) => {
          this.isSubmitting = false;
          this.submitError = toAppError(err).message;
        },
      });
  }
}
