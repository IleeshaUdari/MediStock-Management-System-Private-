import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export type StatCardTone = 'blue' | 'green' | 'purple' | 'amber' | 'red' | 'gray';

const TONE_CLASSES: Record<StatCardTone, { bg: string; fg: string }> = {
  blue: { bg: 'bg-blue-50', fg: 'text-blue-700' },
  green: { bg: 'bg-emerald-50', fg: 'text-emerald-700' },
  purple: { bg: 'bg-violet-50', fg: 'text-violet-700' },
  amber: { bg: 'bg-amber-50', fg: 'text-amber-600' },
  red: { bg: 'bg-red-50', fg: 'text-red-600' },
  gray: { bg: 'bg-gray-100', fg: 'text-gray-600' },
};

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './stat-card.html',
})

export class StatCardComponent {

  @Input({ required: true }) label = '';

  @Input({ required: true }) value: string | number | null = '';

  @Input({ required: true }) icon = 'insights';

  @Input() tone: StatCardTone = 'blue';

  @Input() loading = false;

  @Input() trendValue: string | null = null;

  @Input() trendDirection: 'up' | 'down' = 'up';

  get toneClasses() {
    return TONE_CLASSES[this.tone];
  }

}
