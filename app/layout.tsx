import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { APP_CONFIG } from "@/lib/config";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_CONFIG.name} — Restaurant POS & QR Table Ordering`,
  description: "Modern POS and QR code table ordering platform tailored for Indian cafés and restaurants.",
  metadataBase: new URL(APP_CONFIG.baseUrl),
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
      </body>
    </html>
  );
}
