import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';

export interface DaySchedule {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

@Component({
  selector: 'app-operating-hours',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatSlideToggleModule, MatButtonModule],
  templateUrl: './operating-hours.html',
  styleUrl: './operating-hours.scss',
})
export class OperatingHoursComponent {
  
  schedules: DaySchedule[] = [
    { day: 'Monday', isOpen: true, openTime: '08:00 AM', closeTime: '06:00 PM' },
    { day: 'Tuesday', isOpen: true, openTime: '08:00 AM', closeTime: '06:00 PM' },
    { day: 'Wednesday', isOpen: true, openTime: '08:00 AM', closeTime: '06:00 PM' },
    { day: 'Thursday', isOpen: true, openTime: '08:00 AM', closeTime: '06:00 PM' },
    { day: 'Friday', isOpen: true, openTime: '08:00 AM', closeTime: '05:00 PM' },
    { day: 'Saturday', isOpen: false, openTime: '09:00 AM', closeTime: '01:00 PM' },
    { day: 'Sunday', isOpen: false, openTime: '--:--', closeTime: '--:--' },
  ];

  onReset(): void {
    this.schedules[5].isOpen = false;
    this.schedules[6].isOpen = false;
  }

  onSave(): void {
    console.log('Saved Operating Hours:', this.schedules);
  }
}
