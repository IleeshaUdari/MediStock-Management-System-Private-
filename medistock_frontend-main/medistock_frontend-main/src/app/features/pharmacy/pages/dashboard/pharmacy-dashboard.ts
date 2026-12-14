import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

import { StatCardComponent } from '../../components/stat-card/stat-card';

type SalesPeriod = 'today' | 'week' | 'month';

interface ActionRequiredItem {
  id: string;
  name: string;
  minStock: number;
  currentStock: number;
}

type OrderStatus = 'confirmed' | 'pending' | 'processing';

interface RecentOrder {
  id: string;
  orderCode: string;
  customerName: string;
  customerType: string;
  dateTime: string;
  amount: number;
  status: OrderStatus;
}

interface ChartPoint {
  label: string;
  value: number;
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  confirmed: 'Confirmed',
  pending: 'Pending',
  processing: 'Processing',
};

const ORDER_STATUS_CLASSES: Record<OrderStatus, string> = {
  confirmed: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-600',
  processing: 'bg-blue-50 text-blue-700',
};

const CHART_DATA: Record<SalesPeriod, ChartPoint[]> = {
  today: [
    { label: '8am', value: 320 },
    { label: '10am', value: 580 },
    { label: '12pm', value: 940 },
    { label: '2pm', value: 720 },
    { label: '4pm', value: 1120 },
    { label: '6pm', value: 890 },
    { label: '8pm', value: 1250 },
  ],
  week: [
    { label: 'Mon', value: 2100 },
    { label: 'Tue', value: 3400 },
    { label: 'Wed', value: 2800 },
    { label: 'Thu', value: 4250 },
    { label: 'Fri', value: 3900 },
    { label: 'Sat', value: 5200 },
    { label: 'Sun', value: 3100 },
  ],
  month: [
    { label: 'Wk 1', value: 14200 },
    { label: 'Wk 2', value: 18900 },
    { label: 'Wk 3', value: 16400 },
    { label: 'Wk 4', value: 21500 },
  ],
};

@Component({
  selector: 'app-pharmacy-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatTooltipModule, StatCardComponent],
  templateUrl: './pharmacy-dashboard.html',
  styleUrl: './pharmacy-dashboard.scss',
})
export class PharmacyDashboardComponent {
  protected readonly statusLabels = ORDER_STATUS_LABELS;
  protected readonly statusClasses = ORDER_STATUS_CLASSES;


  protected readonly totalProducts = signal(1452);
  protected readonly totalProductsTrend = signal('+2.4%');

  protected readonly todaysSales = signal(4250);
  protected readonly todaysSalesTrend = signal('+10.5%');

  protected readonly pendingOrders = signal(12);
  protected readonly pendingRx = signal(8);
  protected readonly lowStockItems = signal(6);

  protected readonly period = signal<SalesPeriod>('today');

  protected readonly periodOptions: { value: SalesPeriod; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ];

  private readonly chartWidth = 700;
  private readonly chartHeight = 220;
  private readonly chartPaddingX = 24;
  private readonly chartPaddingY = 20;

  protected readonly chartPoints = computed<ChartPoint[]>(() => CHART_DATA[this.period()]);

  private readonly plottedPoints = computed(() => {
    const points = this.chartPoints();
    const values = points.map((p) => p.value);
    const max = Math.max(...values);
    const min = Math.min(0, Math.min(...values));
    const range = max - min || 1;

    const usableWidth = this.chartWidth - this.chartPaddingX * 2;
    const usableHeight = this.chartHeight - this.chartPaddingY * 2;

    return points.map((point, index) => {
      const x =
        this.chartPaddingX + (points.length === 1 ? usableWidth / 2 : (index / (points.length - 1)) * usableWidth);
      const y = this.chartPaddingY + usableHeight - ((point.value - min) / range) * usableHeight;
      return { ...point, x, y };
    });
  });

  protected readonly linePath = computed(() =>
    this.plottedPoints()
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' '),
  );

  protected readonly areaPath = computed(() => {
    const points = this.plottedPoints();
    if (!points.length) return '';
    const baseline = this.chartHeight - this.chartPaddingY;
    const first = points[0];
    const last = points[points.length - 1];
    return `${this.linePath()} L ${last.x.toFixed(1)} ${baseline} L ${first.x.toFixed(1)} ${baseline} Z`;
  });

  protected readonly chartViewBox = `0 0 ${this.chartWidth} ${this.chartHeight}`;

  setPeriod(value: SalesPeriod): void {
    this.period.set(value);
  }


  protected readonly actionRequiredItems = signal<ActionRequiredItem[]>([
    { id: 'RX-001', name: 'Amoxicillin 500mg', minStock: 50, currentStock: 12 },
    { id: 'RX-002', name: 'Lisinopril 10mg', minStock: 100, currentStock: 45 },
    { id: 'RX-003', name: 'Metformin 850mg', minStock: 200, currentStock: 100 },
    { id: 'RX-004', name: 'Ibuprofen 400mg', minStock: 300, currentStock: 150 },
  ]);

  protected readonly recentOrders = signal<RecentOrder[]>([
    {
      id: '1',
      orderCode: '#ORD-2023-8901',
      customerName: 'Eleanor Richards',
      customerType: 'Walk-in Patient',
      dateTime: 'Oct 24, 09:15 AM',
      amount: 124.5,
      status: 'confirmed',
    },
    {
      id: '2',
      orderCode: '#ORD-2023-8902',
      customerName: 'Dr. Smith Clinic',
      customerType: 'B2B Account',
      dateTime: 'Oct 24, 09:45 AM',
      amount: 1450.0,
      status: 'pending',
    },
    {
      id: '3',
      orderCode: '#ORD-2023-8903',
      customerName: 'Marcus Johnson',
      customerType: 'Online Refill',
      dateTime: 'Oct 24, 10:30 AM',
      amount: 45.0,
      status: 'processing',
    },
    {
      id: '4',
      orderCode: '#ORD-2023-8904',
      customerName: 'Sarah Williams',
      customerType: 'Walk-in Patient',
      dateTime: 'Oct 24, 11:05 AM',
      amount: 89.75,
      status: 'pending',
    },
  ]);

  trackById(_index: number, item: { id: string }): string {
    return item.id;
  }
}
