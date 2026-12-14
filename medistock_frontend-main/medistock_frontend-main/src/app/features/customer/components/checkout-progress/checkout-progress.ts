import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export interface CheckoutStep {
  label: string;
}

@Component({
  selector: 'app-checkout-progress',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './checkout-progress.html',
})
export class CheckoutProgress {
  @Input() step = 1;

  @Input() steps: CheckoutStep[] = [
    { label: 'Delivery' },
    { label: 'Verification' },
    { label: 'Payment' },
    { label: 'Review' },
  ];

  stateFor(index: number): 'done' | 'current' | 'upcoming' {
    const stepNumber = index + 1;

    if (stepNumber < this.step) return 'done';
    if (stepNumber === this.step) return 'current';

    return 'upcoming';
  }
}
