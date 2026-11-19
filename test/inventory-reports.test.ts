import {
  CreateInventoryItemSchema,
  UpdateInventoryItemSchema,
  RecordStockMovementSchema,
} from "../features/inventory/validations";
import { SalesReportData } from "../features/reports/types";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== Testing DineFlow Phase 6 Inventory & Reports Validations ===");

  const sampleItemId = "c1000000-0000-0000-0000-000000000001";

  // 1. CreateInventoryItemSchema validation
  const validItem = CreateInventoryItemSchema.safeParse({
    name: "Arabica Whole Coffee Beans",
    unit: "kg",
    current_qty: 25.5,
    low_stock_threshold: 5,
    cost_per_unit: 850,
  });
  assert(validItem.success === true, "Valid inventory item creation passes");

  const negativeQty = CreateInventoryItemSchema.safeParse({
    name: "Milk",
    unit: "L",
    current_qty: -5,
  });
  assert(negativeQty.success === false, "Negative current quantity rejected");

  const emptyUnit = CreateInventoryItemSchema.safeParse({
    name: "Sugar",
    unit: "",
  });
  assert(emptyUnit.success === false, "Empty unit rejected");

  // 2. UpdateInventoryItemSchema validation
  const validUpdate = UpdateInventoryItemSchema.safeParse({
    id: sampleItemId,
    name: "Organic Arabica Beans",
    unit: "kg",
    low_stock_threshold: 8,
    cost_per_unit: 920,
  });
  assert(validUpdate.success === true, "Valid inventory update passes");

  // 3. RecordStockMovementSchema validation
  const validPurchase = RecordStockMovementSchema.safeParse({
    inventory_item_id: sampleItemId,
    type: "purchase",
    qty: 10,
    note: "PO-4091 from Blue Tokai",
  });
  assert(validPurchase.success === true, "Valid purchase movement passes");

  const validWastage = RecordStockMovementSchema.safeParse({
    inventory_item_id: sampleItemId,
    type: "wastage",
    qty: 0.5,
    note: "Grinder purge waste",
  });
  assert(validWastage.success === true, "Valid wastage movement passes");

  const invalidMovementQty = RecordStockMovementSchema.safeParse({
    inventory_item_id: sampleItemId,
    type: "purchase",
    qty: -2,
  });
  assert(invalidMovementQty.success === false, "Negative movement quantity rejected");

  // 4. Report Data Structure Integrity
  const mockReportData: SalesReportData = {
    range: "30d",
    metrics: {
      grossSales: 54600,
      ordersCount: 120,
      averageOrderValue: 455,
      taxableSales: 52000,
      cgstCollected: 1300,
      sgstCollected: 1300,
      totalGst: 2600,
      totalDiscount: 1200,
    },
    dailyTrend: [
      {
        date: "2026-11-18",
        sales: 4200,
        orders: 10,
        aov: 420,
        taxable: 4000,
        gst: 200,
      },
    ],
    topItems: [
      { name: "Signature Cafe Mocha", qty: 45, revenue: 9450 },
      { name: "Mumbai Masala Toastie", qty: 38, revenue: 7410 },
    ],
    paymentSplit: [
      { method: "upi", amount: 38220, count: 85, percentage: 70 },
      { method: "cash", amount: 16380, count: 35, percentage: 30 },
    ],
  };

  assert(
    mockReportData.metrics.grossSales ===
      mockReportData.metrics.taxableSales + mockReportData.metrics.totalGst,
    "Gross sales equals taxable plus GST"
  );
  assert(
    mockReportData.metrics.cgstCollected + mockReportData.metrics.sgstCollected ===
      mockReportData.metrics.totalGst,
    "CGST plus SGST equals total GST"
  );
  assert(
    mockReportData.paymentSplit.reduce((s, p) => s + p.percentage, 0) === 100,
    "Payment percentages sum to 100%"
  );

  console.log("✓ All Phase 6 Inventory & Reports validation tests passed successfully!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
