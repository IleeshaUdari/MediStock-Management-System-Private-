import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { AdminSidenavComponent } from '../../../shared/components/admin-sidenav/admin-sidenav';
import { AdminHeaderComponent } from '../../../shared/components/admin-header/admin-header';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, MatSidenavModule, AdminSidenavComponent, AdminHeaderComponent],
  templateUrl: './admin-layout.html',
})
export class AdminLayoutComponent {

  private breakpointObserver = inject(BreakpointObserver);


  protected readonly isMobile = toSignal(

    this.breakpointObserver.observe([Breakpoints.XSmall, Breakpoints.Small]).pipe(map((result) => result.matches)),
    
    { initialValue: false },

  );

  protected readonly mobileMenuOpen = signal(false);

  toggleMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }
  
}
