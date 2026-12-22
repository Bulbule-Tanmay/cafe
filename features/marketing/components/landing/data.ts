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

export interface TourStep {
  id: string;
  tabLabel: string;
  role: string;
  title: string;
  description: string;
  imageSrc: string;
  aspect: "mobile" | "desktop" | "receipt";
  callouts: Array<{
    title: string;
    description: string;
    badge: string;
  }>;
}

export const PRODUCT_TOUR_STEPS: TourStep[] = [
  {
    id: "diner",
    tabLabel: "1. Diner QR Experience",
    role: "Guest on Phone",
    title: "Instant table QR ordering with milk & sweetness choices",
    description:
      "Guests point their phone camera at the tabletop QR code and see your full menu loaded instantly on 4G. No App Store download, no APK, no registration wall. They customize milk, sweetness, and add-ons in seconds.",
    imageSrc: "/marketing/screen-diner-menu-v2.webp",
    aspect: "mobile",
    callouts: [
      {
        badge: "0 app install",
        title: "Standard Safari & Chrome browser",
        description: "Works on every modern smartphone without installing an application.",
      },
      {
        badge: "Indian FSSAI tags",
        title: "Veg & Non-Veg indicators",
        description: "Compliant green circle and red triangle standard marks beside every dish.",
      },
      {
        badge: "One-tap consent",
        title: "Soft Web Push opt-in prompt",
        description: "Diners opt-in after ordering so you can message them on their lock screen.",
      },
    ],
  },
  {
    id: "kitchen",
    tabLabel: "2. Kitchen Display (KDS)",
    role: "Kitchen & Baristas",
    title: "Real-time 4-column tickets with audio chimes",
    description:
      "Replace paper kitchen order tickets (KOT) with a live, color-coded screen. The kitchen hears a soft chime whenever an order arrives and advances tickets from Pending to Preparing to Ready with one tap.",
    imageSrc: "/marketing/screen-kds-board-v2.webp",
    aspect: "desktop",
    callouts: [
      {
        badge: "Instant sync",
        title: "Real-time ticket updates",
        description: "Orders land on the kitchen screen in milliseconds via Supabase Realtime.",
      },
      {
        badge: "Auditory alert",
        title: "Two-tone web audio chime",
        description: "Staff hear a friendly two-tone bell so no ticket sits unnoticed on busy shifts.",
      },
      {
        badge: "Clear stages",
        title: "Pending → Preparing → Ready → Paid",
        description: "Keeps front-of-house and kitchen completely synchronized without yelling.",
      },
    ],
  },
  {
    id: "counter",
    tabLabel: "3. Counter POS & Settlement",
    role: "Cashier & Staff",
    title: "Fast table billing, 50/50 GST and dynamic UPI QR",
    description:
      "Manage dine-in tables, walk-in takeaways, and quick settlements. Automatically computes 2.5% CGST + 2.5% SGST with rupee round-off, and prints 80mm thermal receipts or shares digital bills over WhatsApp.",
    imageSrc: "/marketing/screen-pos-billing-v2.webp",
    aspect: "desktop",
    callouts: [
      {
        badge: "Statutory GST",
        title: "50/50 CGST & SGST Split",
        description: "Calculated pre-discount with exact fiscal-year invoice sequencing.",
      },
      {
        badge: "0% commission",
        title: "Dynamic NPCI UPI QR code",
        description: "Bill-specific UPI QR deposited directly to your bank via GPay, PhonePe or Paytm.",
      },
      {
        badge: "80mm thermal",
        title: "One-click USB/Bluetooth printing",
        description: "ESC/POS compatible thermal receipt formatting for standard printers.",
      },
    ],
  },
  {
    id: "owner",
    tabLabel: "4. Owner Reports & Analytics",
    role: "Café Owner",
    title: "Live turnover, UPI vs Cash split, and GST ledger",
    description:
      "See gross revenue, completed orders, average order value, payment method split, and your statutory 50/50 CGST/SGST tax summary ledger in real time—exportable to CSV in one click.",
    imageSrc: "/marketing/screen-owner-reports-v2.webp",
    aspect: "desktop",
    callouts: [
      {
        badge: "Live metrics",
        title: "Real-time revenue & AOV",
        description: "Filter by Today, 7 Days, 30 Days, This Month, or All Time in one tap.",
      },
      {
        badge: "Payment split",
        title: "UPI vs Cash breakdown",
        description: "Track exact digital UPI share and transaction counts straight from settlement.",
      },
      {
        badge: "GST ready",
        title: "50/50 CGST & SGST ledger",
        description: "Statutory tax summary ready for monthly filing with one-click CSV export.",
      },
    ],
  },
  {
    id: "marketing",
    tabLabel: "5. Marketing & Promotions Hub",
    role: "Growth & Retention",
    title: "Broadcast offers for ₹0 and measure exact ₹ sales",
    description:
      "When Tuesday is quiet or rain pours, launch a Web Push broadcast straight to regulars' lock screens. Track subscribers, delivery rate, clicks, orders, and 24-hour attributed revenue in ₹.",
    imageSrc: "/marketing/screen-marketing-hub-v2.webp",
    aspect: "desktop",
    callouts: [
      {
        badge: "₹0 per message",
        title: "Unlimited lock-screen broadcasts",
        description: "No WhatsApp per-conversation fee (₹0.75–₹0.90) and zero risk of number bans.",
      },
      {
        badge: "Attribution window",
        title: "24-hour revenue tracking",
        description: "Know exactly how many diners ordered and the total ₹ revenue generated per campaign.",
      },
      {
        badge: "Table tents",
        title: "Built-in Offers QR & Coupons",
        description: "Generate printable counter QR tents and discount codes right from the same screen.",
      },
    ],
  },
  {
    id: "composer",
    tabLabel: "6. Push Campaign Composer",
    role: "One-Tap Broadcasts",
    title: "Pick a template, preview the lock screen, hit send",
    description:
      "Launch Happy Hour, Weekend Offer, New Item, or Festive Treat alerts in seconds with a live Android & iOS lock-screen preview, audience targeting, deep links, and automated IST quiet hours.",
    imageSrc: "/marketing/screen-campaign-composer-v2.webp",
    aspect: "desktop",
    callouts: [
      {
        badge: "Live preview",
        title: "Android & iOS lock-screen mockup",
        description: "See exactly how your title, message, and CTA render before you broadcast.",
      },
      {
        badge: "DPDP compliant",
        title: "Quiet Hours 10 PM to 8 AM IST",
        description: "Auto-delays late-night sends to 8:00 AM unless you explicitly override.",
      },
      {
        badge: "Smart targeting",
        title: "Send now or schedule later",
        description: "Target all subscribers or VIP segments, upload a banner image, and test on your device first.",
      },
    ],
  },
];

export interface IllustrativeScenario {
  id: string;
  tag: string;
  title: string;
  context: string;
  action: string;
  result: {
    broadcastCost: string;
    orders: string;
    revenue: string;
    roi: string;
  };
}

export const ILLUSTRATIVE_SCENARIOS: IllustrativeScenario[] = [
  {
    id: "tuesday",
    tag: "Mid-week slowdown",
    title: "Quiet Tuesday Afternoon",
    context: "Counter is empty at 3:30 PM with 4 staff on duty and 18 tables vacant.",
    action: "Send lock-screen push: '☕ Buy 1 Pour-Over, Get 1 Fresh Scone on us before 6 PM.'",
    result: {
      broadcastCost: "₹0 (unlimited push)",
      orders: "14 tables seated",
      revenue: "₹6,320 attributed sales",
      roi: "Pure profit on slow hours",
    },
  },
  {
    id: "rain",
    tag: "Monsoon shower",
    title: "Pouring Friday Evening",
    context: "Sudden heavy rain in Indiranagar/Koregaon Park keeps diners inside their offices.",
    action: "Send broadcast: '🌧️ Raining outside? Warm Belgian hot chocolate + toastie combo waiting for you.'",
    result: {
      broadcastCost: "₹0 (vs ₹900 on WhatsApp)",
      orders: "22 orders placed",
      revenue: "₹9,840 attributed sales",
      roi: "Zero template delay",
    },
  },
  {
    id: "fresh-bake",
    tag: "Weekend batch",
    title: "Saturday Morning Croissants",
    context: "Fresh batch of almond croissants comes out of the oven at 9:15 AM.",
    action: "Send broadcast: '🥐 Flaky croissants just out of the oven! 20% off for the next 45 minutes.'",
    result: {
      broadcastCost: "₹0 (instant delivery)",
      orders: "Sold out in 38 mins",
      revenue: "₹4,620 attributed sales",
      roi: "Zero unsold food waste",
    },
  },
];

export const ELSEWHERE_COST_BREAKDOWN = [
  { item: "Standard Café POS & Billing Software", cost: "₹1,500 – ₹3,000 / mo" },
  { item: "Table QR Ordering Platform", cost: "₹1,200 – ₹2,500 / mo" },
  { item: "WhatsApp Marketing Campaigns (10k msgs)", cost: "₹7,500 – ₹9,000 / mo" },
  { item: "Kitchen Display System (KDS) add-on", cost: "₹800 – ₹1,500 / mo" },
  { item: "Aggregator Marketplace Commissions (15-25%)", cost: "₹15,000 – ₹45,000 / mo" },
];
