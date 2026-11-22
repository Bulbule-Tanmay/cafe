import { PublicReceiptClientView } from "@/features/billing/components/public-receipt-client-view";

export default function PreviewReceiptPage() {
  return (
    <PublicReceiptClientView
      order={{
        id: "ord-001",
        order_no: "101",
        bill_number: "CRY-2627-0101",
        payment_status: "paid",
        subtotal: 380,
        tax_total: 19,
        discount_total: 0,
        round_off: 1,
        grand_total: 400,
        roundup_credit: 7,
        wallet_redeemed: 50,
        created_at: new Date().toISOString(),
      }}
      restaurant={{
        name: "Cafe Mocha",
        phone: "9876543210",
        address: "12th Main, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
        gstin: "29AAAAA0000A1Z5",
        receipt_header: "Welcome to Cafe Mocha!",
        receipt_footer: "Thank you for dining with us!",
      }}
      items={[
        {
          id: "item-1",
          name_snapshot: "Iced Cappuccino",
          price_snapshot: 190,
          qty: 2,
        },
      ]}
      payments={[
        {
          id: "pay-1",
          method: "wallet",
          amount: 50,
          created_at: new Date().toISOString(),
        },
        {
          id: "pay-2",
          method: "cash",
          amount: 350,
          amount_received: 400,
          change_returned: 43,
          roundup_credit: 7,
          created_at: new Date().toISOString(),
        },
      ]}
      upiQrDataUrl={null}
    />
  );
}
