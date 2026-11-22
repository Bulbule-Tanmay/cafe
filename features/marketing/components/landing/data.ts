export type FaqCategory = "push" | "billing" | "ordering" | "setup" | "account";

export interface Faq {
  question: string;
  answer: string;
  category: FaqCategory;
}

export const FAQ_CATEGORIES: Array<{ id: FaqCategory; label: string; blurb: string }> = [
  { id: "push", label: "Web Push & marketing", blurb: "Lock-screen offers, WhatsApp costs, consent and ROI." },
  { id: "billing", label: "Billing, GST & UPI", blurb: "CGST/SGST, commission and dynamic UPI QR." },
  { id: "ordering", label: "Ordering & kitchen", blurb: "QR menus, counter POS, KDS and inventory." },
  { id: "setup", label: "Setup & hardware", blurb: "Devices, printers and going live in minutes." },
  { id: "account", label: "Plans & accounts", blurb: "Renewals, cancellation and staff roles." },
];

export const HOME_FAQS: Faq[] = [
  {
    question: "Does Web Push work on Apple iPhones and iOS Safari?",
    answer:
      "Yes. Since iOS 16.4, Apple Safari supports standard W3C Web Push notifications on iPhones and iPads. Diners add your café's ordering page to their Home Screen in two taps, after which they receive native lock-screen notifications identical to App Store applications without installing any app.",
    category: "push",
  },
  {
    question: "How does Web Push marketing compare to WhatsApp Business API costs in India?",
    answer:
      "WhatsApp Business API charges ₹0.75 to ₹0.90 per marketing conversation in India plus third-party BSP markup fees, costing ₹7,500 to ₹9,000 for 10,000 broadcasts. Cryemic Web Push provides unlimited broadcasts for ₹0 per message within the flat ₹499/month subscription, eliminating per-message expenses.",
    category: "push",
  },
  {
    question: "Is Web Push compliant with the Indian Digital Personal Data Protection (DPDP) Act, 2023?",
    answer:
      "Yes. Web Push relies on voluntary, affirmative diner consent managed through native browser permission dialogs. No personal mobile numbers or Aadhaar IDs are required for delivery, subscribers can revoke permissions in one tap from browser settings, and automated Quiet Hours (10 PM to 8 AM IST) prevent night disturbances.",
    category: "push",
  },
  {
    question: "How do Indian cafés handle 50/50 CGST and SGST on restaurant bills?",
    answer:
      "Under Indian GST law, standalone non-AC and AC restaurants generally levy 5% GST without Input Tax Credit (ITC), split equally as 2.5% CGST and 2.5% SGST. Cryemic automatically applies this split, rounds the final total to the nearest rupee, and produces compliant sequential fiscal-year tax invoices.",
    category: "billing",
  },
  {
    question: "Does Cryemic charge any percentage commission on food orders?",
    answer:
      "No. Cryemic charges zero percent (0%) commission on food and beverage sales. Your café keeps 100% of diner bill totals. The only fee is our predictable flat software subscription of ₹499 per month (GST-inclusive).",
    category: "billing",
  },
  {
    question: "How does dynamic NPCI UPI QR code payment work on bills?",
    answer:
      "Cryemic generates a dynamic Bharat UPI QR code directly on each guest receipt matching the exact bill total down to the rupee. Diners scan with GPay, PhonePe, Paytm, or BHIM, and funds settle instantly directly into your bank account without payment gateway cuts.",
    category: "billing",
  },
  {
    question: "Do I need to purchase proprietary POS hardware or dedicated touchscreens?",
    answer:
      "No. Cryemic is 100% cloud-based and responsive. Counter staff can manage orders, KDS tickets, and billing on any existing iPad, Android tablet, laptop, or mobile phone. No costly proprietary hardware or multi-year terminal leases are required.",
    category: "setup",
  },
  {
    question: "Can I connect standard 80mm thermal receipt printers?",
    answer:
      "Yes. Cryemic natively outputs cleanly formatted 80mm thermal receipt layouts compatible with standard USB, Bluetooth, and network thermal printers via native browser printing (ESC/POS compatible). Digital WhatsApp bill links can also be shared with one tap.",
    category: "setup",
  },
  {
    question: "How quickly can an independent café go live on Cryemic?",
    answer:
      "Setup takes under 5 minutes. You register your outlet, input your UPI ID and GSTIN, add your menu categories and items (or use our AI bulk menu import), generate printable table QR codes, and begin accepting diner orders immediately.",
    category: "setup",
  },
  {
    question: "How do diners order at the table without downloading an app?",
    answer:
      "Diners point their smartphone camera at the table-specific QR tent card. The browser opens the café's digital menu instantly, where guests customize modifiers (milk type, sweetness, add-ons), place orders, and track preparation status in real-time.",
    category: "ordering",
  },
  {
    question: "Can customers still order at the counter if they prefer not to use QR?",
    answer:
      "Yes. Cryemic includes a full Counter Point of Sale (POS) interface. Cashiers can key in walk-in dine-in orders or takeaway parcels with two taps, print kitchen tickets (KOT), and settle via cash, card, or dynamic UPI QR.",
    category: "ordering",
  },
  {
    question: "What is a Kitchen Display System (KDS) and how does Cryemic provide it?",
    answer:
      "A KDS replaces physical paper kitchen order tickets with a live digital orders screen. Cryemic's live board features two-tone web audio chimes when new tickets arrive and tracks four clear workflow states: Pending, Preparing, Ready, and Paid.",
    category: "ordering",
  },
  {
    question: "How does Cryemic track recipe ingredient inventory and prevent wastage?",
    answer:
      "Each menu item can be linked to raw inventory ingredients with deduction quantities. When an order is settled, ingredients automatically deduct from stock, low-stock warnings alert managers, and manual wastage movements can be logged with reason codes.",
    category: "ordering",
  },
  {
    question: "What happens if a monthly subscription payment fails?",
    answer:
      "If an automated renewal charge fails via Razorpay, Cryemic activates an automatic 3-day grace period during which your POS, KDS, and QR ordering continue operating uninterrupted. You can update payment methods anytime in your billing dashboard.",
    category: "account",
  },
  {
    question: "Can I cancel my Cryemic subscription at any time?",
    answer:
      "Yes. You can cancel your recurring monthly subscription with a single click from the restaurant dashboard under Billing. Service remains fully active through the end of your paid 30-day period with no lock-in contracts or exit penalties.",
    category: "account",
  },
  {
    question: "Why do WhatsApp Business accounts get banned when marketing cafés?",
    answer:
      "Meta enforces strict spam algorithms and quality ratings on WhatsApp Business phone numbers. If diners mark unsolicited promotional messages as spam, Meta degrades the phone quality rating and permanently blocks the phone number, severing your customer contact channel.",
    category: "push",
  },
  {
    question: "How does campaign revenue attribution measure marketing success?",
    answer:
      "When diners tap a Web Push alert or promotional link, Cryemic attaches an attribution token to their session. If the diner orders within 24 hours, the order revenue (in ₹) is attributed to that campaign, showing real ROI on marketing.",
    category: "push",
  },
  {
    question: "Can staff members have restricted access permissions?",
    answer:
      "Yes. Cryemic enforces five distinct operational roles: Owner (full administrative access), Manager (menu, tables, inventory, reports), Cashier (POS and bill settlement), Waiter (view tickets and calls), and Super Admin (platform maintenance).",
    category: "account",
  },
];
