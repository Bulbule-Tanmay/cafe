import { BillingView } from "@/features/billing/components/billing-view";

export default function PreviewBillingPage() {
  const mockRestaurant = {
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
    receipt_header: "Welcome to Cafe Mocha!",
    receipt_footer: "Thank you for dining with us!",
    roundup_enabled: true,
    roundup_max_inr: 9,
  };

  const mockActiveOrders = [
    {
      id: "ord-001",
      order_no: "101",
      table_id: "tbl-001",
      table_label: "Table 4",
      source: "qr" as const,
      status: "ready",
      customer_name: "Rahul Sharma",
      customer_phone: "9876543210",
      note: null,
      subtotal: 380,
      tax_total: 19,
      discount_total: 0,
      round_off: 1,
      grand_total: 400,
      payment_status: "unpaid" as const,
      bill_number: null,
      created_at: new Date().toISOString(),
      items: [
        {
          id: "item-1",
          name_snapshot: "Iced Cappuccino",
          price_snapshot: 190,
          qty: 2,
          modifiers_snapshot: [],
          item_note: null,
        },
      ],
    },
  ];

  return (
    <div className="p-6 bg-[#eef7e7] min-h-screen">
      <BillingView
        restaurant={mockRestaurant}
        initialActiveOrders={mockActiveOrders}
        initialSettledBills={[]}
      />
    </div>
  );
}
