export type SaleStatus = 'Completed' | 'Pending Claim' | 'Refunded';

export interface SaleTransaction {
  itemId: string;
  orderId: string;
  customerName: string;
  customerMeta: string;
  dateTime: string;
  paymentMethod: string;
  paymentMeta: string;
  amount: number;
  status: SaleStatus;
  statusClass: string;
}

export interface SalesStat {
  label: string;
  value: string;
  icon: string;
  changeLabel: string;
  changeType: 'up' | 'down';
  compareLabel: string;
}

export interface RevenuePoint {
  label: string;
  value: number;
}

export interface CategoryShare {
  name: string;
  percent: number;
  barClass: string;
  dotClass: string;
}

export const SALES_STATS: SalesStat[] = [
  {
    label: "Today's Sales",
    value: '$4,250.00',
    icon: 'payments',
    changeLabel: '+5.2%',
    changeType: 'up',
    compareLabel: 'vs yesterday',
  },
  {
    label: 'Weekly Sales',
    value: '$28,450.00',
    icon: 'calendar_view_week',
    changeLabel: '+12.4%',
    changeType: 'up',
    compareLabel: 'vs last week',
  },
  {
    label: 'Monthly Sales',
    value: '$112,890.50',
    icon: 'calendar_month',
    changeLabel: '-2.3%',
    changeType: 'down',
    compareLabel: 'vs last month',
  },
  {
    label: 'Total Orders',
    value: '3,482',
    icon: 'shopping_cart',
    changeLabel: '+8.7%',
    changeType: 'up',
    compareLabel: 'vs last month',
  },
  {
    label: 'Average Order Value',
    value: '$32.40',
    icon: 'receipt_long',
    changeLabel: '-5.0%',
    changeType: 'down',
    compareLabel: 'vs last month',
  },
];

export const REVENUE_TREND: RevenuePoint[] = [
  { label: 'Mon', value: 45 },
  { label: 'Tue', value: 55 },
  { label: 'Wed', value: 40 },
  { label: 'Thu', value: 95 },
  { label: 'Fri', value: 65 },
  { label: 'Sat', value: 70 },
  { label: 'Sun', value: 60 },
];

export const TOP_CATEGORIES: CategoryShare[] = [
  { name: 'Prescription Drugs', percent: 45, barClass: 'bg-blue-600', dotClass: 'bg-blue-600' },
  { name: 'Over-the-Counter', percent: 30, barClass: 'bg-emerald-500', dotClass: 'bg-emerald-500' },
  { name: 'Vitamins & Supplements', percent: 15, barClass: 'bg-amber-400', dotClass: 'bg-amber-400' },
  { name: 'Personal Care', percent: 10, barClass: 'bg-purple-400', dotClass: 'bg-purple-400' },
];

const STATUS_CLASS: Record<SaleStatus, string> = {
  Completed: 'status-badge--completed',
  'Pending Claim': 'status-badge--pending',
  Refunded: 'status-badge--refunded',
};

const RAW_TRANSACTIONS: Omit<SaleTransaction, 'statusClass'>[] = [
  {
    itemId: 'MSL-0031',
    orderId: 'MORD-032',
    customerName: 'Sarah Jenkins',
    customerMeta: 'Walk-in',
    dateTime: 'Oct 24, 2025 14:32 PM',
    paymentMethod: 'Card',
    paymentMeta: '4242',
    amount: 124.5,
    status: 'Completed',
  },
  {
    itemId: 'MSL-0129',
    orderId: 'MORD-134',
    customerName: 'Michael Chang',
    customerMeta: 'Account: MC-002',
    dateTime: 'Oct 24, 2025 13:15 PM',
    paymentMethod: 'Cash',
    paymentMeta: '',
    amount: 45.0,
    status: 'Completed',
  },
  {
    itemId: 'MSL-0129',
    orderId: 'MORD-134',
    customerName: 'Elena Rodriguez',
    customerMeta: 'Walk-in',
    dateTime: 'Oct 24, 2025 11:40 AM',
    paymentMethod: 'Insurance',
    paymentMeta: '',
    amount: 210.8,
    status: 'Pending Claim',
  },
  {
    itemId: 'MSL-0018',
    orderId: 'MORD-149',
    customerName: 'David Kim',
    customerMeta: 'Walk-in',
    dateTime: 'Oct 24, 2025 10:03 AM',
    paymentMethod: 'Card',
    paymentMeta: '1938',
    amount: 19.99,
    status: 'Refunded',
  },
];

export const SALE_TRANSACTIONS: SaleTransaction[] = RAW_TRANSACTIONS.map((t) => ({
  ...t,
  statusClass: STATUS_CLASS[t.status],
}));
