
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PharmacyActionsComponent } from '../pharmacy-header-actions/pharmacy-header-actions';

@Component({
  selector: 'app-pharmacy-header',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    PharmacyActionsComponent
  ],
  templateUrl: './pharmacy-header.html',
  styleUrl: './pharmacy-header.scss',
})
export class PharmacyHeaderComponent {
  @Input() title = 'MediStock';
  @Output() menuToggle = new EventEmitter<void>();
}
