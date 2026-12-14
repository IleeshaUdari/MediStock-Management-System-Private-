import { Component, Input, OnChanges, SimpleChanges, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { getAvatarColors, getInitials } from '../../../utils/avatar.util';
import { resolveMediaUrl } from '../../../utils/media-url.util';

@Component({
  selector: 'app-user-avatar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-avatar.html',
})
export class UserAvatarComponent implements OnChanges {
  @Input({ required: true }) name = '';
  @Input() imageUrl: string | null = null;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';

  protected readonly imageFailed = signal(false);

  protected readonly initials = computed(() => getInitials(this.name || '?'));
  protected readonly colors = computed(() => getAvatarColors(this.name || '?'));
  protected readonly resolvedImageUrl = computed(() => resolveMediaUrl(this.imageUrl));

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['imageUrl']) {
      this.imageFailed.set(false);
    }
  }

  protected readonly sizeClasses = computed(() => {
    switch (this.size) {
      case 'sm':
        return 'w-8 h-8 text-xs';
      case 'lg':
        return 'w-16 h-16 text-xl';
      case 'md':

      default:
        return 'w-10 h-10 text-sm';
    }
  });

  onImageError(): void {
    this.imageFailed.set(true);
  }
}
