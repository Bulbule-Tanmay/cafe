import { SalesReportData } from "../types";

/**
 * Escapes a CSV cell value cleanly and neutralizes spreadsheet formula injection (CWE-1236).
 * Values starting with =, +, -, @, \t, or \r are prefixed with a single quote.
 */
function escapeCSV(val: string | number): string {
  let str = String(val ?? "");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates a comprehensive CSV string and triggers a browser download.
 */
export function exportReportToCSV(restaurantName: string, data: SalesReportData) {
  const lines: string[] = [];

  // Title Block
  lines.push(`${escapeCSV(restaurantName)} - Sales & Tax Report`);
  lines.push(`Generated On,${escapeCSV(new Date().toLocaleString("en-IN"))}`);
  lines.push(`Date Range,${escapeCSV(data.range.toUpperCase())}`);
  lines.push("");

  // Section 1: Executive KPI Summary
  lines.push("--- EXECUTIVE SUMMARY ---");
  lines.push("Metric,Value");
  lines.push(`Gross Sales (INR),${data.metrics.grossSales.toFixed(2)}`);
  lines.push(`Total Completed Orders,${data.metrics.ordersCount}`);
  lines.push(`Average Order Value (INR),${data.metrics.averageOrderValue.toFixed(2)}`);
  lines.push(`Taxable Turnover (INR),${data.metrics.taxableSales.toFixed(2)}`);
  lines.push(`CGST Collected (INR),${data.metrics.cgstCollected.toFixed(2)}`);
  lines.push(`SGST Collected (INR),${data.metrics.sgstCollected.toFixed(2)}`);
  lines.push(`Total GST Collected (INR),${data.metrics.totalGst.toFixed(2)}`);
  lines.push(`Total Discounts Granted (INR),${data.metrics.totalDiscount.toFixed(2)}`);
  lines.push("");

  // Section 2: Daily Sales Breakdown
  lines.push("--- DAILY SALES BREAKDOWN ---");
  lines.push("Date,Orders,Gross Sales (INR),Taxable Sales (INR),GST (INR),Avg Order (INR)");
  for (const day of data.dailyTrend) {
    lines.push(
      [
        escapeCSV(day.date),
        day.orders,
        day.sales.toFixed(2),
        day.taxable.toFixed(2),
        day.gst.toFixed(2),
        day.aov.toFixed(2),
      ].join(",")
    );
  }
  lines.push("");

  // Section 3: Top Selling Items
  lines.push("--- TOP SELLING ITEMS ---");
  lines.push("Rank,Dish Name,Quantity Sold,Total Revenue (INR)");
  data.topItems.forEach((item, idx) => {
    lines.push(
      [
        idx + 1,
        escapeCSV(item.name),
        item.qty,
        item.revenue.toFixed(2),
      ].join(",")
    );
  });
  lines.push("");

  // Section 4: Payment Methods Split
  lines.push("--- PAYMENT METHODS SPLIT ---");
  lines.push("Method,Transactions Count,Amount Collected (INR),Percentage Share");
  for (const p of data.paymentSplit) {
    lines.push(
      [
        escapeCSV(p.method.toUpperCase()),
        p.count,
        p.amount.toFixed(2),
        `${p.percentage.toFixed(1)}%`,
      ].join(",")
    );
  }

  const csvContent = lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const cleanName = restaurantName.toLowerCase().replace(/[^a-z0-9]/g, "-");
  const filename = `${cleanName}-report-${data.range}-${new Date().toISOString().slice(0, 10)}.csv`;

  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
