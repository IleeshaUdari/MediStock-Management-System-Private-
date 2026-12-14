import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-admin-placeholder-page',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './placeholder-page.html',
})
export class PlaceholderPageComponent {

  private route = inject(ActivatedRoute);

  protected readonly title = toSignal(

    this.route.data.pipe(map((d) => (d['title'] as string) || 'Coming soon')),

    { initialValue: 'Coming soon' },

  );


}
