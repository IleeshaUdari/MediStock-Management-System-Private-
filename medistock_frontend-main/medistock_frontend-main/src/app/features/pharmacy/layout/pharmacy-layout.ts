import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { PharmacySideNav } from '../../../shared/components/pharmacy-sidenav/pharmacy-sidenav';
import { PharmacyHeaderComponent } from '../../../shared/components/pharmacy-header/pharmacy-header';

@Component({
  selector: 'app-pharmacy-layout',
  standalone: true,
  imports: [RouterOutlet, MatSidenavModule, PharmacySideNav, PharmacyHeaderComponent],
  templateUrl: './pharmacy-layout.html',
})
export class PharmacyLayout {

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
