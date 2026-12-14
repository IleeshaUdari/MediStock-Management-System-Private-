import { Component, OnInit , OnDestroy,signal} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { AuthStateService } from '../../../features/auth/services/auth-state.service';
import { UserRole } from '../../../core/models/auth-model';

@Component({
  selector: 'app-loading-screen',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatProgressBarModule

  ],
  templateUrl: './loading-screen.html',
  styles: ``,
})

export class LoadingScreen implements OnInit {

  progress = signal(0);

  loadingMessage = signal('Initializing application...');

  private timer?: ReturnType<typeof setInterval>;

  constructor(private router: Router, private authState: AuthStateService) {}

  private destinationForRole(role: UserRole | null): string {

    switch (role) {

      case 'admin':
        return '/admin/dashboard';

      case 'pharmacy':
        return '/pharmacy/dashboard';

      case 'customer':
      default:
        return '/home';

    }

  }

  ngOnInit(): void {

    const messages = [

      'Initializing application...',
      'Loading pharmacy network...',
      'Synchronizing inventory catalogs...',
      'Connecting secure services...',
      'Preparing dashboard...'

    ];

    let index = 0;

    this.timer = setInterval(() => {

      const currentProgress = this.progress() + 2;

      this.progress.set(currentProgress);

      if ( currentProgress % 20 === 0 && index < messages.length - 1) {

        index++;

        this.loadingMessage.set(messages[index]);

      }

      if (currentProgress >= 100) {

        this.progress.set(100);

        setTimeout(() => {

          const role = this.authState.role();
          this.router.navigate([this.destinationForRole(role)]);

        }, 100);

      }

    }, 100);
  }

  

  ngOnDestroy(): void {

    if (this.timer) {

      clearInterval(this.timer);
      this.timer = undefined;

    }
    
  }

}
