// NOTE: The backend does not yet expose a public "browse/search medicines"
// endpoint (only /api/v1/wishlist works against real pharmacy_medicine rows).
// Until that endpoint exists, the storefront (home page + product details)
// uses this static catalog. `pharmacyMedicineId` is what gets sent to the
// wishlist API, so once a real medicines endpoint exists this file can be
// deleted and these ids can come straight from the API response instead.

export interface CatalogProduct {
  pharmacyMedicineId: number;
  name: string;
  description: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  prescriptionRequired: boolean;
  manufacturer: string;
  brand: string;
  strength: string;
  packSize: string;
  tag?: string;
  images: string[];
}

export const PRODUCT_CATALOG: CatalogProduct[] = [
  {
    pharmacyMedicineId: 1,
    name: 'Paracetamol 500mg Tablets',
    description: 'Fast-acting pain reliever and fever reducer suitable for mild to moderate pain.',
    category: 'First Aid',
    price: 4.99,
    rating: 4.8,
    reviewCount: 96,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'PharmaCorp Ltd.',
    brand: 'Panadol',
    strength: '500mg',
    packSize: '10 x 10 Tablets',
    images: [
      'https://placehold.co/600x400/e2e8f0/1e293b?text=Paracetamol+500mg',
      'https://placehold.co/600x400/e2e8f0/1e293b?text=Box+Side',
    ],
  },
  {
    pharmacyMedicineId: 2,
    name: 'Vitamin C 1000mg Effervescent',
    description: 'Immune support supplement with effervescent tablets for easy daily use.',
    category: 'Vitamins',
    price: 12.5,
    rating: 4.9,
    reviewCount: 58,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'HealthPlus Nutrition',
    brand: 'Redoxon',
    strength: '1000mg',
    packSize: '20 Tablets',
    images: [
      'https://placehold.co/600x400/e2e8f0/1e293b?text=Vitamin+C+1000mg',
      'https://placehold.co/600x400/e2e8f0/1e293b?text=Tube+Detail',
    ],
  },
  {
    pharmacyMedicineId: 3,
    name: 'Digital Infrared Thermometer',
    description: 'Non-contact infrared thermometer for fast, accurate temperature readings.',
    category: 'Medical Devices',
    price: 35.0,
    rating: 4.7,
    reviewCount: 41,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'MediTech Devices',
    brand: 'ThermoScan',
    strength: 'N/A',
    packSize: '1 Unit',
    images: [
      'https://placehold.co/600x400/e2e8f0/1e293b?text=Infrared+Thermometer',
      'https://placehold.co/600x400/e2e8f0/1e293b?text=Display+Close-up',
    ],
  },
  {
    pharmacyMedicineId: 4,
    name: 'N95 Medical Face Masks (20 Pack)',
    description: 'NIOSH-approved N95 respirator masks providing high-filtration protection.',
    category: 'First Aid',
    price: 18.99,
    originalPrice: 22.99,
    rating: 4.6,
    reviewCount: 73,
    inStock: true,
    prescriptionRequired: false,
    manufacturer: 'SafeGuard Health',
    brand: 'AeroPro',
    strength: 'N/A',
    packSize: '20 Masks',
    tag: 'Sale',
    images: [
      'https://placehold.co/600x400/e2e8f0/1e293b?text=N95+Face+Masks',
      'https://placehold.co/600x400/e2e8f0/1e293b?text=Pack+of+20',
    ],
  },
];

export function getProductById(pharmacyMedicineId: number): CatalogProduct | undefined {
  return PRODUCT_CATALOG.find((p) => p.pharmacyMedicineId === pharmacyMedicineId);
}
