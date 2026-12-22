import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { APP_CONFIG } from "@/lib/config";
import { AnalyticsProvider } from "@/components/analytics/analytics-provider";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#45c800",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_CONFIG.baseUrl),
  title: {
    default: `${APP_CONFIG.name} — Restaurant POS & QR Table Ordering`,
    template: `%s | ${APP_CONFIG.name}`,
  },
  description:
    "Modern POS and QR code table ordering platform tailored for Indian cafés and restaurants. 0% commission dynamic UPI QR, statutory GST billing, and lock-screen Web Push marketing.",
  applicationName: APP_CONFIG.name,
  authors: [{ name: APP_CONFIG.founder.name, url: APP_CONFIG.founder.linkedin }],
  generator: "Next.js",
  keywords: [
    "restaurant POS India",
    "cafe QR ordering",
    "QR code menu India",
    "restaurant GST billing software",
    "dynamic UPI QR billing",
    "web push marketing for cafes",
    "WhatsApp marketing alternative",
    "kitchen display system KDS",
    "thermal receipt billing",
  ],
  alternates: {
    canonical: "./",
  },
  openGraph: {
    title: `${APP_CONFIG.name} — Restaurant POS & QR Table Ordering`,
    description:
      "Modern POS and QR code table ordering platform tailored for Indian cafés and restaurants. 0% commission UPI QR and lock-screen Web Push marketing.",
    url: APP_CONFIG.baseUrl,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_CONFIG.name} — Restaurant POS & QR Table Ordering`,
    description:
      "Modern POS and QR code table ordering platform tailored for Indian cafés and restaurants. ₹499/month flat.",
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
    other: {
      "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION || "",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/icon-192.png",
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-IN"
      className={`${bricolage.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg text-ink font-sans flex flex-col">
        {children}
        <AnalyticsProvider />
      </body>
    </html>
  );
}
