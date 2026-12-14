import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { CategoryOption, MedicineCategoryOption, ProductCreateRequest } from '../../../core/models/product-create.model';


const MOCK_CATEGORIES: CategoryOption[] = [
  { id: 1, name: 'First Aid' },
  { id: 2, name: 'Vitamins & Supplements' },
  { id: 3, name: 'Medical Devices' },
  { id: 4, name: 'Personal Care' },
  { id: 5, name: 'Baby Care' },
];

const MOCK_MEDICINE_CATEGORIES: MedicineCategoryOption[] = [
  { id: 1, name: 'Antibiotics' },
  { id: 2, name: 'Analgesics' },
  { id: 3, name: 'Cardiovascular' },
  { id: 4, name: 'Antidiabetic' },
  { id: 5, name: 'Respiratory' },
  { id: 6, name: 'Gastrointestinal' },
  { id: 7, name: 'Vitamins' },
];

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private readonly api: ApiService) {}

  getCategories(): Observable<CategoryOption[]> {

    return of(MOCK_CATEGORIES).pipe(delay(150));

  }


  getMedicineCategories(): Observable<MedicineCategoryOption[]> {

    return of(MOCK_MEDICINE_CATEGORIES).pipe(delay(150));

  }


  createProduct(request: ProductCreateRequest): Observable<{ id: number }> {
    const form = new FormData();

    form.append('medicine', JSON.stringify(request.medicine));
    form.append('pharmacy_medicine', JSON.stringify(request.pharmacyMedicine));

    request.images.forEach((image, index) => {
      form.append('images', image.file, image.file.name);
      form.append(
        `image_meta_${index}`,
        JSON.stringify({
          is_primary: image.isPrimary,
          display_order: image.displayOrder,
        }),
      );
    });

    return of({ id: Math.floor(Math.random() * 100000) }).pipe(delay(400));
  }
}
