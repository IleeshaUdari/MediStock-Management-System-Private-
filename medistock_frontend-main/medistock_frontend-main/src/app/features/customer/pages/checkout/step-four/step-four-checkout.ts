import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CheckoutWizardService } from '../../../services/checkout-wizard.service';
import { PaymentMethod } from '../../../../../core/models/checkout.model';

@Component({
  selector: 'app-step-four-checkout',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './step-four-checkout.html',
  styleUrl: './step-four-checkout.scss',
})
export class StepFourCheckout implements OnInit {

  private readonly router = inject(Router);
  private readonly wizard = inject(CheckoutWizardService);

  protected readonly PaymentMethod = PaymentMethod;
  protected readonly order = this.wizard.confirmedOrder;

  ngOnInit(): void {
    if (!this.order()) {
      this.router.navigate(['/checkout/step-one']);
    }
  }

  viewInvoice(): void {
    this.router.navigate(['/checkout/invoice']);
  }

  downloadInvoice(): void {
    this.router.navigate(['/checkout/invoice'], { queryParams: { download: 1 } });
  }

  continueShopping(): void {
    this.wizard.reset();
    this.router.navigate(['/home']);
  }
}
