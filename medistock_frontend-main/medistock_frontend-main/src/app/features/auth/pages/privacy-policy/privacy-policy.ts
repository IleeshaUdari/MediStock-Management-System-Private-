import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './privacy-policy.html',
})
export class PrivacyPolicyComponent {
  constructor(private readonly location: Location) {}

  goBack(): void {
    this.location.back();
  }
}
