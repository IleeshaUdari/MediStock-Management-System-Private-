import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';


export interface MedicineItem {
  id: string;
  name: string;
  dosage: string;
  sku: string;
  category: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  dosageForm: string;
  strength: string;
  packSize: string;
  priceRate: number;
  costPrice: number;
  stock: number;
  lowThreshold: number;
  prescription: boolean;
  status: 'ACTIVE' | 'INACTIVE';
  earliestExpiry: string;
  imageUrl?: string;
}

@Component({
  selector: 'app-medicine-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule,
  ],
  templateUrl: './medicine-management.html',
  styleUrl: './medicine-management.scss',
})

export class MedicineManageComponent implements OnInit {
  isAddModalOpen = false;
  isDetailsModalOpen = false;
  isStockModalOpen = false;
  isDeleteModalOpen = false;

  selectedMedicine: MedicineItem | null = null;
  stockAdjustmentType: 'ADD' | 'REMOVE' = 'ADD';

  addMedicineForm!: FormGroup;
  stockForm!: FormGroup;

  medicines: MedicineItem[] = [
    {
      id: '1',
      name: 'Amoxicillin 500mg',
      dosage: 'Capsules - 100 pack',
      sku: 'MEDI-AMX-500-CAP',
      category: 'Antibiotics',
      brandName: 'Amoxil',
      genericName: 'Amoxicillin',
      manufacturer: 'PharmaCorp Inc.',
      dosageForm: 'Capsule',
      strength: '500mg',
      packSize: '100 Caps / Box',
      priceRate: 400.0,
      costPrice: 12.5,
      stock: 245,
      lowThreshold: 20,
      prescription: true,
      status: 'ACTIVE',
      earliestExpiry: 'Oct 24, 2025',
    },
    {
      id: '2',
      name: 'Salbutamol Inhaler',
      dosage: '100mcg - 200 doses',
      sku: 'MEDI-SAL-100-INH',
      category: 'Respiratory',
      brandName: 'Ventolin',
      genericName: 'Salbutamol',
      manufacturer: 'GlaxoSmithKline',
      dosageForm: 'Inhaler',
      strength: '100mcg',
      packSize: '1 Inhaler / Box',
      priceRate: 1250.0,
      costPrice: 850.0,
      stock: 12,
      lowThreshold: 15,
      prescription: true,
      status: 'ACTIVE',
      earliestExpiry: 'Dec 15, 2025',
    },
    {
      id: '3',
      name: 'Paracetamol 500mg',
      dosage: 'Tablets - 100 pack',
      sku: 'MEDI-PAR-500-TAB',
      category: 'Painkillers',
      brandName: 'Panadol',
      genericName: 'Paracetamol',
      manufacturer: 'GSK Healthcare',
      dosageForm: 'Tablet',
      strength: '500mg',
      packSize: '100 Tabs / Box',
      priceRate: 450.0,
      costPrice: 200.0,
      stock: 850,
      lowThreshold: 50,
      prescription: false,
      status: 'ACTIVE',
      earliestExpiry: 'Jan 10, 2026',
    },
  ];

  constructor(private fb: FormBuilder, private router: Router) {}

  ngOnInit(): void {
    this.initForms();
  }

  private initForms(): void {
    this.addMedicineForm = this.fb.group({
      medicineName: ['', Validators.required],
      sku: ['', Validators.required],
      category: ['', Validators.required],
      brand: [''],
      genericName: [''],
      description: [''],
      dosageForm: ['', Validators.required],
      strength: ['', Validators.required],
      packSize: [''],
      manufacturer: [''],
      costPrice: [0, [Validators.required, Validators.min(0)]],
      sellingPrice: [0, [Validators.required, Validators.min(0)]],
      initialStock: [0, [Validators.required, Validators.min(0)]],
      lowThreshold: [10, [Validators.required, Validators.min(0)]],
      prescriptionRequired: [false],
    });

    this.stockForm = this.fb.group({
      quantity: [0, [Validators.required, Validators.min(1)]],
      reason: ['', Validators.required],
      notes: [''],
    });
  }

  get totalMedicinesCount(): number {
    return 124;
  }

  get activeMedicinesCount(): number {
    return 118;
  }

  get lowStockCount(): number {
    return 12;
  }

  get outOfStockCount(): number {
    return 4;
  }

  get calculatedProjectedStock(): number {
    if (!this.selectedMedicine) return 0;
    const qty = Number(this.stockForm.get('quantity')?.value || 0);
    return this.stockAdjustmentType === 'ADD'
      ? this.selectedMedicine.stock + qty
      : Math.max(0, this.selectedMedicine.stock - qty);
  }

  openAddModal(): void {
    this.addMedicineForm.reset({
      costPrice: 0,
      sellingPrice: 0,
      initialStock: 0,
      lowThreshold: 10,
      prescriptionRequired: false,
    });

    this.router.navigate(['/pharmacy/medicine/add-product']);
  }

  closeAddModal(): void {
    this.isAddModalOpen = false;
  }

  openDetailsModal(item: MedicineItem): void {
    this.selectedMedicine = item;
    this.isDetailsModalOpen = true;
  }

  closeDetailsModal(): void {
    this.isDetailsModalOpen = false;
  }

  openStockModal(item: MedicineItem): void {
    this.selectedMedicine = item;
    this.stockAdjustmentType = 'ADD';
    this.stockForm.reset({ quantity: 0, reason: '', notes: '' });
    this.isStockModalOpen = true;
  }

  closeStockModal(): void {
    this.isStockModalOpen = false;
  }

  setStockAdjustmentType(type: 'ADD' | 'REMOVE'): void {
    this.stockAdjustmentType = type;
  }

  openDeleteModal(item: MedicineItem): void {
    this.selectedMedicine = item;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
  }

  submitAddMedicine(): void {
    if (this.addMedicineForm.valid) {
      this.closeAddModal();
    } else {
      this.addMedicineForm.markAllAsTouched();
    }
  }

  submitStockUpdate(): void {
    if (this.stockForm.valid && this.selectedMedicine) {
      this.selectedMedicine.stock = this.calculatedProjectedStock;
      this.closeStockModal();
    } else {
      this.stockForm.markAllAsTouched();
    }
  }

  confirmDeactivate(): void {
    if (this.selectedMedicine) {
      this.selectedMedicine.status = 'INACTIVE';
      this.closeDeleteModal();
      this.closeDetailsModal();
    }
  }

  confirmDelete(): void {
    if (this.selectedMedicine) {
      this.medicines = this.medicines.filter((m) => m.id !== this.selectedMedicine?.id);
      this.closeDeleteModal();
      this.closeDetailsModal();
    }
  }
}
