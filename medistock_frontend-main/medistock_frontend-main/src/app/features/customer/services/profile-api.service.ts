import { Injectable } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { UserDto } from '../../../core/models/auth-api.model';
import {
  ChangePasswordRequestDto,
  UpdateProfileRequestDto,
} from '../../../core/models/profile-api.model';

@Injectable({ providedIn: 'root' })
export class ProfileApiService {
  constructor(private readonly api: ApiService) {}

  getMe() {
    return this.api.get<UserDto>('/users/me');
  }

  updateProfile(payload: UpdateProfileRequestDto) {
    return this.api.patch<UserDto, UpdateProfileRequestDto>('/users/me', payload);
  }

  changePassword(payload: ChangePasswordRequestDto) {
    return this.api.post<{ message: string }, ChangePasswordRequestDto>(
      '/users/me/change-password',
      payload,
    );
  }

  uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return this.api.post<UserDto, FormData>('/users/me/avatar', formData);
  }

  removeAvatar() {
    return this.api.delete<UserDto>('/users/me/avatar');
  }
}
