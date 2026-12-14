import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { ContactMessageRequestDto, ContactMessageResponseDto } from '../../../core/models/contact-api.model';

@Injectable({ providedIn: 'root' })
export class ContactApiService {
  private readonly basePath = '/contact';

  constructor(private readonly api: ApiService) {}

  sendMessage(payload: ContactMessageRequestDto): Observable<ContactMessageResponseDto> {
    return this.api.post<ContactMessageResponseDto, ContactMessageRequestDto>(
      this.basePath,
      payload,
    );
  }
}
