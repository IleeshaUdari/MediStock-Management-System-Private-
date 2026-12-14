import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CheckoutProgress } from '../../../components/checkout-progress/checkout-progress';
import { CheckoutWizardService } from '../../../services/checkout-wizard.service';
import { PayHereService } from '../../../services/payhere.service';
import { PaymentMethod } from '../../../../../core/models/checkout.model';
import { AuthStateService } from '../../../../auth/services/auth-state.service';

@Component({
  selector: 'app-step-three-checkout',
  standalone: true,
  imports: [
    CommonModule,
    CheckoutProgress,
    MatCardModule,
    MatRadioModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './step-three-checkout.html',
  styleUrl: './step-three-checkout.scss',
})
export class StepThreeCheckout {

  private readonly wizard = inject(CheckoutWizardService);

  protected readonly PaymentMethod = PaymentMethod;
  protected readonly totals = this.wizard.totals;
  protected readonly cart = this.wizard.cart;
  protected readonly selectedMethod = this.wizard.paymentMethod;

  protected readonly processing = signal(false);
  protected readonly payhereReady = signal(false);

  constructor(
    private readonly router: Router,
    private readonly payhere: PayHereService,
    private readonly auth: AuthStateService,
    private readonly snackBar: MatSnackBar,
  ) {
    this.payhere
      .load()
      .then(() => this.payhereReady.set(true))
      .catch(() => {
        this.snackBar.open(
          'Could not load the PayHere checkout. You can still pay with Cash on Delivery.',
          'Dismiss',
          { duration: 6000 },
        );
      });
  }

  selectMethod(method: PaymentMethod): void {
    this.wizard.setPaymentMethod(method);
  }

  previousStep(): void {
    this.router.navigate(['/checkout/step-two']);
  }

  pay(): void {
    if (this.selectedMethod() === PaymentMethod.COD) {
      this.wizard.confirmOrder();
      this.router.navigate(['/checkout/step-four']);
      return;
    }

    if (!this.payhereReady()) {
      this.snackBar.open('PayHere is still loading. Please try again in a moment.', 'Dismiss', {
        duration: 4000,
      });
      return;
    }

    const user = this.auth.user();
    const address = this.wizard.addresses().find((a) => a.id === this.wizard.selectedAddressId());

    this.processing.set(true);

    this.payhere.startPayment(
      {
        orderId: `MEDI-${Date.now()}`,
        amount: this.totals().total,
        items: this.cart()
          .map((i) => i.name)
          .join(', '),
        firstName: user?.firstName ?? 'Customer',
        lastName: user?.lastName ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        address: address?.address1 ?? '',
        city: address?.city ?? '',
      },
      {
        onCompleted: () => {
          this.processing.set(false);
          this.wizard.confirmOrder();
          this.router.navigate(['/checkout/step-four']);
        },
        onDismissed: () => {
          this.processing.set(false);
          this.snackBar.open('Payment was cancelled.', 'Dismiss', { duration: 4000 });
        },
        onError: (message) => {
          this.processing.set(false);
          this.snackBar.open(message || 'Payment failed. Please try again.', 'Dismiss', {
            duration: 5000,
          });
        },
      },
    );
  }
}
