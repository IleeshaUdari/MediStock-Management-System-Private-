import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CheckoutWizardService } from '../../../services/checkout-wizard.service';
import { AuthStateService } from '../../../../auth/services/auth-state.service';
import { PaymentMethod } from '../../../../../core/models/checkout.model';

@Component({
  selector: 'app-invoice',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './invoice.html',
  styleUrl: './invoice.scss',
})
export class Invoice implements OnInit {

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly wizard = inject(CheckoutWizardService);
  private readonly auth = inject(AuthStateService);

  protected readonly PaymentMethod = PaymentMethod;
  protected readonly order = this.wizard.confirmedOrder;
  protected readonly customer = this.auth.user;

  ngOnInit(): void {
    if (!this.order()) {
      this.router.navigate(['/checkout/step-one']);
      return;
    }

    if (this.route.snapshot.queryParamMap.get('download') === '1') {
      setTimeout(() => window.print(), 300);
    }
  }

  download(): void {
    window.print();
  }

  lineTotal(qty: number, unitPrice: number): number {
    return qty * unitPrice;
  }
}
