import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-register-progress',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './register-progress.html'
})
export class RegisterProgress {

  @Input() step = 1;
  @Input() totalSteps = 4;
  @Input() label = '';

  get percent(): number {

    return Math.round((this.step / this.totalSteps) * 100);
    
  }

}
