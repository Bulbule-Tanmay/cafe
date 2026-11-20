import { createAdminClient } from "@/lib/supabase/admin";
import { unstable_cache } from "next/cache";
import {
  DateRangeKey,
  SalesReportData,
  DailySalesPoint,
  TopDish,
  PaymentMethodShare,
} from "./types";

interface DbReportOrderItem {
  name_snapshot: string;
  price_snapshot: number | string;
  qty: number;
  modifiers_snapshot?: Array<{
    group_name: string;
    name: string;
    extra_price: number;
  }> | null;
}

interface DbReportPayment {
  method: string;
  amount: number | string;
}

interface DbReportOrder {
  id: string;
  subtotal: number | string;
  tax_total: number | string;
  discount_total: number | string;
  grand_total: number | string;
  order_date_ist: string | null;
  created_at: string;
  order_items?: DbReportOrderItem[];
  payments?: DbReportPayment[];
}

/**
 * Calculates start timestamp for a given date range filter in Indian Standard Time (Asia/Kolkata).
 */
function getIstStartOfRange(range: DateRangeKey): string {
  const now = new Date();
  const istDateFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const todayIst = istDateFormatter.format(now); // "YYYY-MM-DD"
  const [yearStr, monthStr] = todayIst.split("-");
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);

  switch (range) {
    case "today": {
      return `${todayIst}T00:00:00+05:30`;
    }
    case "7d": {
      const d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const dStr = istDateFormatter.format(d);
      return `${dStr}T00:00:00+05:30`;
    }
    case "30d": {
      const d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const dStr = istDateFormatter.format(d);
      return `${dStr}T00:00:00+05:30`;
    }
    case "this_month": {
      const mPadded = month.toString().padStart(2, "0");
      return `${year}-${mPadded}-01T00:00:00+05:30`;
    }
    case "all":
    default:
      return "2020-01-01T00:00:00+05:30";
  }
}

/**
 * Formats a timestamp into an IST date string "YYYY-MM-DD"
 */
function formatIstDateKey(dateIso: string, orderDateIst: string | null): string {
  if (orderDateIst && /^\d{4}-\d{2}-\d{2}$/.test(orderDateIst)) {
    return orderDateIst;
  }
  const date = new Date(dateIso);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Fetches authoritative sales analytics, daily revenue trend, top selling dishes,
 * and payment method distribution for reports, paginating through PostgREST 1000-row limits.
 */
async function fallbackSalesReportData(
  restaurantId: string,
  range: DateRangeKey = "30d"
): Promise<SalesReportData> {
  const supabase = createAdminClient();
  const startDate = getIstStartOfRange(range);

  // 1. Count total orders, then fetch all pages in parallel
  const PAGE_SIZE = 1000;

  const { count: totalCount } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("restaurant_id", restaurantId)
    .in("payment_status", ["paid"])
    .gte("created_at", startDate);

  const total = totalCount ?? 0;
  const pageCount = Math.ceil(total / PAGE_SIZE);

  const pagePromises = Array.from({ length: pageCount }, (_, i) => {
    const from = i * PAGE_SIZE;
    return supabase
      .from("orders")
      .select(`
        id,
        subtotal,
        tax_total,
        discount_total,
        grand_total,
        order_date_ist,
        created_at,
        order_items (
          name_snapshot,
          price_snapshot,
          qty,
          modifiers_snapshot
        ),
        payments (
          method,
          amount
        )
      `)
      .eq("restaurant_id", restaurantId)
      .in("payment_status", ["paid"])
      .gte("created_at", startDate)
      .order("created_at", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
  });

  const pageResults = await Promise.all(pagePromises);
  const allOrders: DbReportOrder[] = [];
  for (const { data, error } of pageResults) {
    if (error) {
      console.error("Error fetching report orders:", error);
      continue;
    }
    if (data) {
      allOrders.push(...(data as unknown as DbReportOrder[]));
    }
  }

  // 2. Aggregate Summary Metrics
  let grossSales = 0;
  let taxableSales = 0;
  let totalGst = 0;
  let totalDiscount = 0;

  // Daily map: "YYYY-MM-DD" in IST -> { sales, orders, taxable, gst }
  const dailyMap = new Map<string, { sales: number; orders: number; taxable: number; gst: number }>();

  // Top items map: name -> { qty, revenue }
  const itemsMap = new Map<string, { qty: number; revenue: number }>();

  // Payment split map: method -> { amount, count }
  const paymentsMap = new Map<string, { amount: number; count: number }>();
  paymentsMap.set("cash", { amount: 0, count: 0 });
  paymentsMap.set("upi", { amount: 0, count: 0 });
  paymentsMap.set("other", { amount: 0, count: 0 });

  for (const order of allOrders) {
    const grandTotal = Number(order.grand_total) || 0;
    const subtotal = Number(order.subtotal) || 0;
    const taxTotal = Number(order.tax_total) || 0;
    const discount = Number(order.discount_total) || 0;

    grossSales += grandTotal;
    taxableSales += subtotal;
    totalGst += taxTotal;
    totalDiscount += discount;

    // Daily grouping in Indian Standard Time
    const dateKey = formatIstDateKey(order.created_at, order.order_date_ist);
    const dayEntry = dailyMap.get(dateKey) || { sales: 0, orders: 0, taxable: 0, gst: 0 };
    dayEntry.sales += grandTotal;
    dayEntry.taxable += subtotal;
    dayEntry.gst += taxTotal;
    dayEntry.orders += 1;
    dailyMap.set(dateKey, dayEntry);

    // Items grouping with modifier prices included
    for (const item of order.order_items || []) {
      const itemName = item.name_snapshot;
      const qty = Number(item.qty) || 1;
      const price = Number(item.price_snapshot) || 0;
      const modsExtra = (item.modifiers_snapshot || []).reduce(
        (sum, m) => sum + (Number(m.extra_price) || 0),
        0
      );
      const revenue = (price + modsExtra) * qty;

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

  const ordersCount = allOrders.length;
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

async function fetchSalesReportData(
  restaurantId: string,
  range: DateRangeKey = "30d"
): Promise<SalesReportData> {
  const supabase = createAdminClient();
  const startDate = getIstStartOfRange(range);

  try {
    const { data: rpcData, error: rpcError } = await supabase.rpc(
      "get_sales_report_aggregates",
      {
        p_restaurant_id: restaurantId,
        p_start_date: startDate,
      }
    );

    if (!rpcError && rpcData && typeof rpcData === "object") {
      const res = rpcData as {
        metrics?: Record<string, unknown>;
        dailyTrend?: Array<Record<string, unknown>>;
        topItems?: Array<Record<string, unknown>>;
        paymentSplit?: Array<Record<string, unknown>>;
      };

      if (res.metrics) {
        return {
          range,
          metrics: {
            grossSales: Number(res.metrics.grossSales) || 0,
            ordersCount: Number(res.metrics.ordersCount) || 0,
            averageOrderValue: Number(res.metrics.averageOrderValue) || 0,
            taxableSales: Number(res.metrics.taxableSales) || 0,
            cgstCollected: Number(res.metrics.cgstCollected) || 0,
            sgstCollected: Number(res.metrics.sgstCollected) || 0,
            totalGst: Number(res.metrics.totalGst) || 0,
            totalDiscount: Number(res.metrics.totalDiscount) || 0,
          },
          dailyTrend: (res.dailyTrend || []).map((d) => ({
            date: String(d.date),
            sales: Number(d.sales) || 0,
            orders: Number(d.orders) || 0,
            aov: Number(d.aov) || 0,
            taxable: Number(d.taxable) || 0,
            gst: Number(d.gst) || 0,
          })),
          topItems: (res.topItems || []).map((t) => ({
            name: String(t.name),
            qty: Number(t.qty) || 0,
            revenue: Number(t.revenue) || 0,
          })),
          paymentSplit: (res.paymentSplit || []).map((p) => ({
            method: (p.method || "other") as "cash" | "upi" | "other",
            amount: Number(p.amount) || 0,
            count: Number(p.count) || 0,
            percentage: Number(p.percentage) || 0,
          })),
        };
      }
    }
  } catch (err) {
    console.warn("RPC get_sales_report_aggregates failed, using fallback:", err);
  }

  return await fallbackSalesReportData(restaurantId, range);
}

/**
 * Authoritative sales report data, computed via PostgreSQL RPC with caching.
 */
export async function getSalesReportData(
  restaurantId: string,
  range: DateRangeKey = "30d"
): Promise<SalesReportData> {
  try {
    return await unstable_cache(
      () => fetchSalesReportData(restaurantId, range),
      [`sales-report-${restaurantId}-${range}`],
      {
        tags: [`reports-${restaurantId}`, `orders-${restaurantId}`],
        revalidate: 60,
      }
    )();
  } catch {
    return await fetchSalesReportData(restaurantId, range);
  }
}
