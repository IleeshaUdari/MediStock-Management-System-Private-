
import { Component, EventEmitter, Input, Output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({

  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './pagination.html',

})
export class PaginationComponent {

  @Input({ required: true }) page = 1;

  @Input({ required: true }) pageSize = 10;

  @Input({ required: true }) itemCount = 0;

  @Input() totalItems: number | null = null;

  @Input() hasNextPage = false;

  @Input() label = 'users';

  @Output() pageChange = new EventEmitter<number>();

  protected readonly rangeStart = computed(() =>
    this.itemCount === 0 ? 0 : (this.page - 1) * this.pageSize + 1,
  );
  protected readonly rangeEnd = computed(() => (this.page - 1) * this.pageSize + this.itemCount);

  protected readonly totalPages = computed(() =>
    this.totalItems && this.totalItems > 0 ? Math.max(1, Math.ceil(this.totalItems / this.pageSize)) : null,
  );

  protected readonly canGoPrev = computed(() => this.page > 1);
  protected readonly canGoNext = computed(() => {
    const total = this.totalPages();
    return total ? this.page < total : this.hasNextPage;
  });

  protected readonly pages = computed<(number | '…')[]>(() => {
    const total = this.totalPages();
    if (!total) return [];

    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const current = this.page;

    const pages = new Set<number>([1, total, current, current - 1, current + 1]);

    const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

    const withEllipsis: (number | '…')[] = [];

    let prev = 0;

    for (const p of sorted) {

      if (prev && p - prev > 1) withEllipsis.push('…');
      withEllipsis.push(p);
      prev = p;

    }
    return withEllipsis;

  });

  goTo(target: number | '…'): void {

    if (target === '…') return;

    if (target === this.page) return;

    this.pageChange.emit(target);

  }

  prev(): void {

    if (this.canGoPrev()) this.pageChange.emit(this.page - 1);

  }

  next(): void {

    if (this.canGoNext()) this.pageChange.emit(this.page + 1);
    
  }
}
