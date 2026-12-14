import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ShopsService } from '../../services/shops.service';
import { PharmacyDirectoryItem } from '../../../../core/models/pharmacy-directory.model';
import { PharmacyCardComponent } from '../../components/pharmacy-card/pharmacy-card';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';

@Component({
  selector: 'app-shops',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    PharmacyCardComponent,
    PaginationComponent,
  ],
  templateUrl: './shops.html',
  styleUrl: './shops.scss',
})
export class ShopsComponent {
  protected searchTerm = '';

  constructor(protected readonly shops: ShopsService) {}

  protected trackById(_: number, item: PharmacyDirectoryItem): number {
    return item.id;
  }

  protected onSearch(): void {
    this.shops.setSearch(this.searchTerm);
  }

  protected onPageChange(page: number): void {
    this.shops.setPage(page);
  }

  protected clearSearch(): void {
    this.searchTerm = '';
    this.shops.setSearch('');
  }
}
