import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CheckoutProgress } from '../../../components/checkout-progress/checkout-progress';
import { CheckoutWizardService } from '../../../services/checkout-wizard.service';

@Component({
  selector: 'app-step-one-checkout',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CheckoutProgress,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './step-one-checkout.html',
  styleUrl: './step-one-checkout.scss',
})
export class StepOneCheckout {

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly wizard = inject(CheckoutWizardService);

  protected readonly addresses = this.wizard.addresses;
  protected readonly selectedAddressId = this.wizard.selectedAddressId;
  protected readonly cart = this.wizard.cart;
  protected readonly totals = this.wizard.totals;

  protected readonly showAddForm = signal(false);

  readonly addressForm = this.fb.group({
    label: ['', Validators.required],
    address1: ['', Validators.required],
    address2: [''],
    city: ['', Validators.required],
    district: ['', Validators.required],
    postalCode: ['', Validators.required],
  });

  selectAddress(id: string): void {
    this.wizard.selectAddress(id);
    this.showAddForm.set(false);
  }

  toggleAddForm(): void {
    this.showAddForm.update((v) => !v);
  }

  saveNewAddress(): void {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }

    const created = this.wizard.addAddress(this.addressForm.getRawValue() as any);
    this.wizard.selectAddress(created.id);
    this.addressForm.reset();
    this.showAddForm.set(false);
  }

  continue(): void {
    if (!this.selectedAddressId()) {
      return;
    }

    this.router.navigate(['/checkout/step-two']);
  }
}
