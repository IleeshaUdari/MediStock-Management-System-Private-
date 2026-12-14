import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-account-select',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatCardModule,
    MatButtonModule,
    RouterLink
  ],
  templateUrl: './account-select.html',
  styleUrl: './account-select.scss'
})
export class AccountSelect {

  selectedRole: 'customer' | 'pharmacy' | null = null;

  constructor(private router: Router) { }

  selectRole(role: 'customer' | 'pharmacy') {

    this.selectedRole = role;

  }

  continue(): void {

    if (!this.selectedRole) {

      return;

    }

    if (this.selectedRole === 'customer') {

      this.router.navigate(['/register/customer']);

    } else {

      this.router.navigate(['/register/pharmacy/step-one']);

    }

  }


}
