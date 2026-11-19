import { createAdminClient } from "@/lib/supabase/admin";
import {
  DateRangeKey,
  SalesReportData,
  ReportSummaryMetrics,
  DailySalesPoint,
  TopDish,
  PaymentMethodShare,
} from "./types";

/**
 * Calculates start timestamp for a given date range filter.
 */
function getStartDate(range: DateRangeKey): string {
  const now = new Date();

  switch (range) {
    case "today": {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      return today.toISOString();
    }
    case "7d": {
      const d7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return d7.toISOString();
    }
    case "30d": {
      const d30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      return d30.toISOString();
    }
    case "this_month": {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
      return monthStart.toISOString();
    }
    case "all":
    default:
      return new Date(2020, 0, 1).toISOString();
  }
}

/**
 * Fetches authoritative sales analytics, daily revenue trend, top selling dishes,
 * and payment method distribution for reports.
 */
export async function getSalesReportData(
  restaurantId: string,
  range: DateRangeKey = "30d"
): Promise<SalesReportData> {
  const supabase = createAdminClient();
  const startDate = getStartDate(range);

  // 1. Fetch completed and paid orders within range
  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (
        name_snapshot,
        price_snapshot,
        qty
      ),
      payments (
        method,
        amount
      )
    `)
    .eq("restaurant_id", restaurantId)
    .in("payment_status", ["paid"])
    .gte("created_at", startDate)
    .order("created_at", { ascending: true });

  if (ordersError || !orders) {
    console.error("Error fetching report orders:", ordersError);
    return {
      range,
      metrics: {
        grossSales: 0,
        ordersCount: 0,
        averageOrderValue: 0,
        taxableSales: 0,
        cgstCollected: 0,
        sgstCollected: 0,
        totalGst: 0,
        totalDiscount: 0,
      },
      dailyTrend: [],
      topItems: [],
      paymentSplit: [],
    };
  }

  // 2. Aggregate Summary Metrics
  let grossSales = 0;
  let taxableSales = 0;
  let totalGst = 0;
  let totalDiscount = 0;

  // Daily map: "YYYY-MM-DD" -> { sales, orders, taxable, gst }
  const dailyMap = new Map<string, { sales: number; orders: number; taxable: number; gst: number }>();

  // Top items map: name -> { qty, revenue }
  const itemsMap = new Map<string, { qty: number; revenue: number }>();

  // Payment split map: method -> { amount, count }
  const paymentsMap = new Map<string, { amount: number; count: number }>();
  paymentsMap.set("cash", { amount: 0, count: 0 });
  paymentsMap.set("upi", { amount: 0, count: 0 });
  paymentsMap.set("other", { amount: 0, count: 0 });

  for (const order of orders) {
    const grandTotal = Number(order.grand_total) || 0;
    const subtotal = Number(order.subtotal) || 0;
    const taxTotal = Number(order.tax_total) || 0;
    const discount = Number(order.discount_total) || 0;

    grossSales += grandTotal;
    taxableSales += subtotal;
    totalGst += taxTotal;
    totalDiscount += discount;

    // Daily grouping
    const dateKey = order.created_at.slice(0, 10);
    const dayEntry = dailyMap.get(dateKey) || { sales: 0, orders: 0, taxable: 0, gst: 0 };
    dayEntry.sales += grandTotal;
    dayEntry.taxable += subtotal;
    dayEntry.gst += taxTotal;
    dayEntry.orders += 1;
    dailyMap.set(dateKey, dayEntry);

    // Items grouping
    for (const item of order.order_items || []) {
      const itemName = item.name_snapshot;
      const qty = Number(item.qty) || 1;
      const price = Number(item.price_snapshot) || 0;
      const revenue = price * qty;

      const current = itemsMap.get(itemName) || { qty: 0, revenue: 0 };
      current.qty += qty;
      current.revenue += revenue;
      itemsMap.set(itemName, current);
    }

    // Payments grouping
    for (const p of order.payments || []) {
      const method = (p.method || "other").toLowerCase();
      const amount = Number(p.amount) || 0;

      const currentP = paymentsMap.get(method) || { amount: 0, count: 0 };
      currentP.amount += amount;
      currentP.count += 1;
      paymentsMap.set(method, currentP);
    }
  }

  const ordersCount = orders.length;
  const averageOrderValue = ordersCount > 0 ? Math.round(grossSales / ordersCount) : 0;
  const halfGst = Math.round((totalGst / 2) * 100) / 100;

  // Format daily trend
  const dailyTrend: DailySalesPoint[] = Array.from(dailyMap.entries()).map(([date, val]) => ({
    date,
    sales: val.sales,
    orders: val.orders,
    aov: val.orders > 0 ? Math.round(val.sales / val.orders) : 0,
    taxable: val.taxable,
    gst: val.gst,
  }));

  // Format top items (sorted by revenue descending)
  const topItems: TopDish[] = Array.from(itemsMap.entries())
    .map(([name, val]) => ({
      name,
      qty: val.qty,
      revenue: val.revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  // Format payment split
  const totalPaymentSum = Array.from(paymentsMap.values()).reduce((s, p) => s + p.amount, 0);
  const paymentSplit: PaymentMethodShare[] = Array.from(paymentsMap.entries())
    .map(([method, val]) => ({
      method: method as "cash" | "upi" | "other",
      amount: val.amount,
      count: val.count,
      percentage: totalPaymentSum > 0 ? Math.round((val.amount / totalPaymentSum) * 100) : 0,
    }))
    .filter((p) => p.count > 0 || p.amount > 0);

  return {
    range,
    metrics: {
      grossSales,
      ordersCount,
      averageOrderValue,
      taxableSales,
      cgstCollected: halfGst,
      sgstCollected: halfGst,
      totalGst,
      totalDiscount,
    },
    dailyTrend,
    topItems,
    paymentSplit,
  };
}
