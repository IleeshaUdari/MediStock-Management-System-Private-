import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-pharmacy-profile',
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
  templateUrl: './pharmacy-profile.html',
  styleUrl: './pharmacy-profile.scss',
})
export class PharmacyProfileComponent {
  profileForm: FormGroup;

  constructor(private fb: FormBuilder) {

    this.profileForm = this.fb.group({

      pharmacyName: ['MediStock Central Pharmacy', Validators.required],
      registrationNumber: ['PH-987654321-UK', Validators.required],
      leadPharmacist: ['Dr. Sarah Jenkins', Validators.required],
      gphcRegistration: ['2071234', Validators.required],
      primaryContactEmail: [
        'contact@medistockcentral.com',
        [Validators.required, Validators.email],
      ],
      primaryPhone: ['+44 20 7123 4567', Validators.required],

    });
    
  }

  onSave(): void {
    if (this.profileForm.valid) {
      console.log('Saved Profile:', this.profileForm.value);
    }
  }

  onCancel(): void {
    this.profileForm.reset();
  }
}
