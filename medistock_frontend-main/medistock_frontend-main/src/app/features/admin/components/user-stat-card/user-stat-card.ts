import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export type StatCardTone = 'blue' | 'green' | 'gray' | 'red' | 'amber';

const TONE_CLASSES: Record<StatCardTone, { bg: string; fg: string }> = {

  blue: { bg: 'bg-blue-50', fg: 'text-blue-700' },
  green: { bg: 'bg-emerald-50', fg: 'text-emerald-700' },
  gray: { bg: 'bg-gray-100', fg: 'text-gray-600' },
  red: { bg: 'bg-red-50', fg: 'text-red-600' },
  amber: { bg: 'bg-amber-50', fg: 'text-amber-600' },

};

@Component({

  selector: 'app-user-stat-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './user-stat-card.html',

})

export class UserStatCardComponent {
  
  @Input({ required: true }) label = '';
  @Input({ required: true }) value = 0;
  @Input({ required: true }) icon = 'group';
  @Input() tone: StatCardTone = 'blue';
  @Input() loading = false;
  @Input() approximate = false;

  get toneClasses() {
    return TONE_CLASSES[this.tone];
  }
}
