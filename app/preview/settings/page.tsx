import { SettingsManager } from "@/features/settings/components/settings-manager";

export default function PreviewSettingsPage() {
  const mockSettings = {
    id: "rest-001",
    name: "Cafe Mocha",
    slug: "cafe-mocha",
    phone: "9876543210",
    address: "12th Main, Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    gstin: "29AAAAA0000A1Z5",
    gst_enabled: true,
    gst_rate: 5,
    prices_include_gst: false,
    upi_id: "cafemocha@icici",
    logo_url: null,
    cover_url: null,
    cuisine: ["Coffee", "Continental"],
    opening_hours: {
      monday: "08:00 - 23:00",
      tuesday: "08:00 - 23:00",
      wednesday: "08:00 - 23:00",
      thursday: "08:00 - 23:00",
      friday: "08:00 - 23:30",
      saturday: "08:00 - 23:30",
      sunday: "08:00 - 23:00",
    },
    order_acceptance_mode: "manual" as const,
    receipt_header: "Welcome to Cafe Mocha!",
    receipt_footer: "Thank you for dining with us!",
    max_discount_percent: 50,
    plan_status: "active",
    roundup_enabled: true,
    roundup_max_inr: 9,
    roundup_expiry_days: 90,
    roundup_daily_limit_per_phone: 30,
  };

  return (
    <div className="p-6 bg-[#eef7e7] min-h-screen">
      <div className="max-w-5xl mx-auto space-y-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Restaurant Settings Preview
          </h1>
          <p className="text-xs text-muted">
            Configure round-up rewards, wallet liabilities, and billing preferences.
          </p>
        </div>
        <SettingsManager settings={mockSettings} />
      </div>
    </div>
  );
}
