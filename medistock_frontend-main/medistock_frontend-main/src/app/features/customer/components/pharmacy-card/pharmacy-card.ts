import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { PharmacyDirectoryItem } from '../../../../core/models/pharmacy-directory.model';

@Component({
  selector: 'app-pharmacy-card',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule],
  templateUrl: './pharmacy-card.html',
  styleUrl: './pharmacy-card.scss',
})
export class PharmacyCardComponent {
  @Input({ required: true }) pharmacy!: PharmacyDirectoryItem;

  protected get hasDelivery(): boolean {
    return this.pharmacy.fulfillment.includes('delivery');
  }

  protected get productCountLabel(): string {
    return this.pharmacy.productCount.toLocaleString('en-US');
  }
}
