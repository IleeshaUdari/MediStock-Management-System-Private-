import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SaleTransaction } from '../../../../core/models/sales-management.model';

export interface SaleViewDialogData {
  transaction: SaleTransaction;
}

@Component({
  selector: 'app-sale-view-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './sale-view-dialog.html',
})
export class SaleViewDialogComponent {

  constructor(private readonly dialogRef: MatDialogRef<SaleViewDialogComponent>,@Inject(MAT_DIALOG_DATA) readonly data: SaleViewDialogData) {}

  close(): void {
    this.dialogRef.close();
  }
  
}
