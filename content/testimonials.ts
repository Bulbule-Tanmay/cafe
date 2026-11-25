export interface Testimonial {
  id: string;
  name: string;
  role: string;
  cafe: string;
  city: string;
  quote: string;
  metric?: string;
  metricLabel?: string;
  photo?: string;
  verified: boolean;
  dateJoined?: string;
}

/**
 * HONESTY POLICY:
 * In accordance with Cryemic's founder commitment and Indian consumer protection guidelines,
 * we NEVER fabricate customer reviews, metrics, or corporate logos.
 *
 * Real verified testimonials will be added here as the Founding Café Program cohort rolls out.
 */
export const VERIFIED_TESTIMONIALS: Testimonial[] = [];

/**
 * Preview samples for design demonstration only (clearly labeled behind dev / sample flag).
 */
export const SAMPLE_PREVIEWS: Testimonial[] = [
  {
    id: "sample-1",
    name: "Aarav Deshmukh",
    role: "Head Roaster & Co-owner",
    cafe: "The Daily Grind Roastery",
    city: "Koregaon Park, Pune",
    quote:
      "Before Cryemic, sending offers on WhatsApp was giving us heart attacks about phone number bans. Now when a rainy Tuesday hits, one tap sends a lock-screen alert for zero rupees, and 15 people walk in within an hour.",
    metric: "₹18,400",
    metricLabel: "attributed monthly push sales",
    verified: false,
    dateJoined: "Cohort 2026",
  },
  {
    id: "sample-2",
    name: "Meera Sen",
    role: "Founder",
    cafe: "Salt & Flour Artisanal Bakery",
    city: "Indiranagar, Bengaluru",
    quote:
      "Having table QR ordering, kitchen display, and 50/50 GST billing in one tab for ₹499 flat replaces three different software bills. Diners love customizing milk without downloading an app.",
    metric: "0% commission",
    metricLabel: "saved ₹22k/mo vs aggregators",
    verified: false,
    dateJoined: "Cohort 2026",
  },
];
