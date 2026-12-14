import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { WishlistItemAddRequestDto, WishlistResponseDto } from '../../../core/models/wishlist-api.model';

@Injectable({ providedIn: 'root' })
export class WishlistApiService {
  private readonly basePath = '/wishlist';

  constructor(private readonly api: ApiService) {}

  getWishlist(): Observable<WishlistResponseDto> {
    return this.api.get<WishlistResponseDto>(this.basePath);
  }

  addItem(payload: WishlistItemAddRequestDto): Observable<WishlistResponseDto> {
    return this.api.post<WishlistResponseDto, WishlistItemAddRequestDto>(
      `${this.basePath}/items`,
      payload,
    );
  }

  removeItem(itemId: string): Observable<WishlistResponseDto> {
    return this.api.delete<WishlistResponseDto>(`${this.basePath}/items/${itemId}`);
  }

  clear(): Observable<void> {
    return this.api.delete<void>(this.basePath);
  }
}
