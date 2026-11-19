"use server";

import { withRestaurantAuth, ActionResult } from "@/lib/auth";

/**
 * Neutralizes Excel/Google Sheets CSV formula injection attacks by escaping
 * cells that begin with =, +, -, @, or tab/carriage return characters.
 */
function sanitizeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  const str = String(value);
  const unsafeTriggers = ["=", "+", "-", "@", "\t", "\r"];
  const sanitized = unsafeTriggers.some((char) => str.startsWith(char)) ? `'${str}` : str;
  return `"${sanitized.replace(/"/g, '""')}"`;
}

/**
 * Exports customer directory to CSV with formula injection protection.
 * Role required: owner | manager
 */
export async function exportCustomersCsvAction(
  restaurantSlug: string
): Promise<ActionResult<{ csvContent: string; filename: string }>> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const { data: customers, error } = await supabase
      .from("customers")
      .select("name, phone, visits, total_spent, last_visit, created_at")
      .eq("restaurant_id", restaurant.id)
      .order("last_visit", { ascending: false });

    if (error || !customers) {
      return { success: false, error: "Failed to query customer directory." };
    }

    const headers = [
      "Customer Name",
      "Phone Number",
      "Visits Count",
      "Lifetime Spend (INR)",
      "Last Visit",
      "First Joined",
    ];

    const rows = customers.map((c) => [
      sanitizeCsvCell(c.name || "Guest"),
      sanitizeCsvCell(c.phone),
      sanitizeCsvCell(c.visits),
      sanitizeCsvCell(Number(c.total_spent).toFixed(2)),
      sanitizeCsvCell(
        c.last_visit ? new Date(c.last_visit).toLocaleDateString("en-IN") : ""
      ),
      sanitizeCsvCell(
        c.created_at ? new Date(c.created_at).toLocaleDateString("en-IN") : ""
      ),
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const filename = `customers-${restaurant.slug}-${new Date().toISOString().slice(0, 10)}.csv`;

    return {
      success: true,
      data: { csvContent, filename },
    };
  });
}
