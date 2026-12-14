import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProductService } from '../../services/product.service';
import { CategoryOption, MedicineCategoryOption, ProductImageDraft } from '../../../../core/models/product-create.model';

const MAX_IMAGES = 6;
const MAX_IMAGE_SIZE_MB = 5;

@Component({
  selector: 'app-add-product',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    MatTooltipModule,
  ],
  templateUrl: './add-product.html',
  styleUrl: './add-product.scss',
})
export class AddProductComponent implements OnInit, OnDestroy {
  readonly form: FormGroup;

  readonly categories = signal<CategoryOption[]>([]);
  readonly medicineCategories = signal<MedicineCategoryOption[]>([]);
  readonly images = signal<ProductImageDraft[]>([]);
  readonly submitting = signal(false);
  readonly isDragOver = signal(false);

  readonly maxImages = MAX_IMAGES;

  constructor(private readonly fb: FormBuilder, private readonly router: Router, private readonly snackBar: MatSnackBar, private readonly productService: ProductService ) {

    this.form = this.fb.group({

      name: ['', [Validators.required, Validators.maxLength(255)]],
      genericName: ['', Validators.maxLength(255)],
      medicineCategoryId: [null as number | null, Validators.required],
      categoryId: [null as number | null],
      manufacturer: ['', Validators.maxLength(255)],
      brand: ['', Validators.maxLength(255)],
      strength: ['', Validators.maxLength(50)],
      packSize: ['', Validators.maxLength(50)],
      description: ['', Validators.maxLength(500)],
      composition: ['', Validators.maxLength(500)],
      storageInstructions: ['', Validators.maxLength(500)],
      requiresPrescription: [false],
      isControlledSubstance: [false],
      sku: ['', Validators.maxLength(100)],
      batchNumber: ['', Validators.maxLength(100)],
      expiryDate: ['', Validators.required],
      stockQuantity: [0, [Validators.required, Validators.min(0)]],
      reorderLevel: [10, [Validators.required, Validators.min(0)]],
      price: [null as number | null, [Validators.required, Validators.min(0.01)]],
      discountPrice: [null as number | null, [Validators.min(0)]],
      isAvailable: [true],
    });
  }

  ngOnInit(): void {
    this.productService.getCategories().subscribe((categories) => this.categories.set(categories));
    this.productService
      .getMedicineCategories()
      .subscribe((medicineCategories) => this.medicineCategories.set(medicineCategories));
  }

  ngOnDestroy(): void {
    this.images().forEach((image) => URL.revokeObjectURL(image.previewUrl));
  }


  onImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(input.files);
    input.value = '';
  }

  onImageDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    this.addFiles(event.dataTransfer?.files ?? null);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  private addFiles(fileList: FileList | null): void {
    if (!fileList?.length) {
      return;
    }

    const remainingSlots = this.maxImages - this.images().length;

    if (remainingSlots <= 0) {
      this.snackBar.open(`You can upload up to ${this.maxImages} images.`, 'Dismiss', {
        duration: 3000,
      });
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    const rejected: string[] = [];

    const drafts: ProductImageDraft[] = [];

    files.forEach((file, index) => {
      if (!file.type.startsWith('image/')) {
        rejected.push(`${file.name} (not an image)`);
        return;

      }

      if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
        rejected.push(`${file.name} (over ${MAX_IMAGE_SIZE_MB}MB)`);
        return;
      }

      drafts.push({
        clientId: `${Date.now()}-${index}-${file.name}`,
        file,
        previewUrl: URL.createObjectURL(file),
        isPrimary: false,
        displayOrder: this.images().length + drafts.length,
      });
    });

    if (drafts.length) {
      this.images.update((current) => {
        const next = [...current, ...drafts];
        if (!next.some((img) => img.isPrimary) && next.length) {
          next[0].isPrimary = true;
        }
        return next;
      });
    }

    if (rejected.length) {
      this.snackBar.open(`Skipped: ${rejected.join(', ')}`, 'Dismiss', { duration: 4000 });
    }
  }

  setPrimaryImage(clientId: string): void {
    this.images.update((current) =>
      current.map((image) => ({ ...image, isPrimary: image.clientId === clientId })),
    );
  }

  removeImage(clientId: string): void {
    const removed = this.images().find((image) => image.clientId === clientId);

    if (removed) {
      URL.revokeObjectURL(removed.previewUrl);
    }

    this.images.update((current) => {
      const next = current
        .filter((image) => image.clientId !== clientId)
        .map((image, index) => ({ ...image, displayOrder: index }));

      if (next.length && !next.some((img) => img.isPrimary)) {
        next[0].isPrimary = true;
      }

      return next;
    });
  }

  protected trackByClientId(_: number, image: ProductImageDraft): string {
    return image.clientId;
  }

  cancel(): void {
    this.router.navigate(['/pharmacy/inventory']);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snackBar.open('Please fill in the required fields.', 'Dismiss', { duration: 3000 });
      return;
    }

    if (!this.images().length) {
      this.snackBar.open('Add at least one product image.', 'Dismiss', { duration: 3000 });
      return;
    }

    const v = this.form.value;
    this.submitting.set(true);

    this.productService
      .createProduct({
        medicine: {
          name: v.name.trim(),
          generic_name: v.genericName?.trim() || null,
          category_id: v.categoryId,
          medicine_categories_id: v.medicineCategoryId,
          manufacturer: v.manufacturer?.trim() || null,
          brand: v.brand?.trim() || null,
          description: v.description?.trim() || null,
          composition: v.composition?.trim() || null,
          strength: v.strength?.trim() || null,
          pack_size: v.packSize?.trim() || null,
          requires_prescription: v.requiresPrescription,
          is_controlled_substance: v.isControlledSubstance,
          storage_instructions: v.storageInstructions?.trim() || null,
        },
        pharmacyMedicine: {
          sku: v.sku?.trim() || null,
          price: v.price,
          discount_price: v.discountPrice ?? null,
          stock_quantity: v.stockQuantity,
          reorder_level: v.reorderLevel,
          batch_number: v.batchNumber?.trim() || null,
          expiry_date: v.expiryDate,
          is_available: v.isAvailable,
        },
        images: this.images(),
      }).subscribe({ next: () => {

          this.submitting.set(false);

          this.snackBar.open('Product added successfully.', 'Dismiss', { duration: 3000 });

          this.router.navigate(['/pharmacy/inventory']);

        }, error: () => {

        this.submitting.set(false);

          this.snackBar.open('Could not save this product. Please try again.', 'Dismiss', {
            duration: 4000,
          });

          }
      });
  }
}
