export type DateRangeKey = "today" | "7d" | "30d" | "this_month" | "all";

export interface ReportSummaryMetrics {
  grossSales: number;
  ordersCount: number;
  averageOrderValue: number;
  taxableSales: number;
  cgstCollected: number;
  sgstCollected: number;
  totalGst: number;
  totalDiscount: number;
}

export interface DailySalesPoint {
  date: string;
  sales: number;
  orders: number;
  aov: number;
  taxable: number;
  gst: number;
}

export interface TopDish {
  name: string;
  qty: number;
  revenue: number;
  isVeg?: boolean;
}

export interface PaymentMethodShare {
  method: "cash" | "upi" | "other";
  amount: number;
  count: number;
  percentage: number;
}

export interface SalesReportData {
  range: DateRangeKey;
  metrics: ReportSummaryMetrics;
  dailyTrend: DailySalesPoint[];
  topItems: TopDish[];
  paymentSplit: PaymentMethodShare[];
}
