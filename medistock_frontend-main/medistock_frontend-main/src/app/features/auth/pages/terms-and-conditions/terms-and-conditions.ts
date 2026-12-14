import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-terms-and-conditions',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './terms-and-conditions.html',
})
export class TermsAndConditionsComponent {
  constructor(private readonly location: Location) {}

  goBack(): void {
    this.location.back();
  }
}
