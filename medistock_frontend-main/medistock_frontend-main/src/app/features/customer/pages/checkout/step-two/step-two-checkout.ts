import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CheckoutProgress } from '../../../components/checkout-progress/checkout-progress';
import { CheckoutWizardService } from '../../../services/checkout-wizard.service';

@Component({
  selector: 'app-step-two-checkout',
  standalone: true,
  imports: [
    CommonModule,
    CheckoutProgress,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './step-two-checkout.html',
  styleUrl: './step-two-checkout.scss',
})
export class StepTwoCheckout {

  private readonly router =  inject(Router);
  private readonly wizard =  inject(CheckoutWizardService);
  private readonly snackBar =  inject(MatSnackBar);



  protected readonly itemsRequiringPrescription = this.wizard.itemsRequiringPrescription;
  protected readonly prescriptions = this.wizard.prescriptions;
  protected readonly allUploaded = this.wizard.allPrescriptionsUploaded;

  uploadedFor(itemId: string) {
    return this.prescriptions().find((p) => p.itemId === itemId) ?? null;
  }

  onFileSelected(itemId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      this.snackBar.open('File is too large. Please upload a file under 10MB.', 'Dismiss', {
        duration: 5000,
      });
      return;
    }

    this.wizard.uploadPrescription(itemId, file.name);
    input.value = '';
  }

  removeUpload(itemId: string): void {
    this.wizard.removePrescription(itemId);
  }

  previousStep(): void {
    this.router.navigate(['/checkout/step-one']);
  }

  continue(): void {
    if (!this.allUploaded()) {
      this.snackBar.open(
        'Please upload a valid prescription for every marked item before continuing.',
        'Dismiss',
        { duration: 5000 },
      );
      return;
    }

    this.router.navigate(['/checkout/step-three']);
  }
}
