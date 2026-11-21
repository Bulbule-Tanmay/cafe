import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, Phone, Mail, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContactForm } from "@/features/contact/components/contact-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact Us | Café POS & QR Ordering Support India",
  description:
    "Get in touch with the Cryemic team for café onboarding, live POS demonstrations, Web Push marketing, and Indian GST billing support. Based in Pune, India.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: `Contact Us | ${APP_CONFIG.name}`,
    description:
      "Reach the Cryemic team for café onboarding, POS setup, Web Push marketing, and GST billing demonstrations.",
    url: `${APP_CONFIG.baseUrl}/contact`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: `Contact Us | ${APP_CONFIG.name}`,
    description:
      "Reach the Cryemic team for café onboarding, POS setup, Web Push marketing, and GST billing demonstrations.",
  },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      {/* Header */}
      <header className="border-b border-[#E7DFD3] bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B8402A] flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-[#1F1A17]">
              {APP_CONFIG.name}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#6F655C]">
            <Link href="/" className="hover:text-[#1F1A17] transition-colors">
              Home
            </Link>
            <Link href="/pricing" className="hover:text-[#1F1A17] transition-colors">
              Pricing
            </Link>
            <Link href="/cafe-mocha" target="_blank" className="hover:text-[#1F1A17] transition-colors">
              Live Demo
            </Link>
            <Link href="/contact" className="text-[#B8402A] font-bold">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs font-semibold">
                Staff Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520] text-white shadow-xs">
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 space-y-10">
        <Breadcrumbs items={[{ name: "Contact", href: "/contact" }]} />

        <div className="text-center max-w-xl mx-auto space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17]">
            Get in touch with Cryemic
          </h1>
          <p className="text-sm text-[#6F655C]">
            Have a question, need onboarding help, or want a customized café demonstration? We are here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start max-w-4xl mx-auto">
          {/* Direct Support Info (5 cols) */}
          <div className="md:col-span-5 bg-white p-6 rounded-3xl border border-[#E7DFD3] shadow-xs space-y-6">
            <div>
              <h2 className="text-base font-bold font-display text-[#1F1A17]">
                Reach our team directly
              </h2>
              <p className="text-xs text-[#6F655C] mt-1">
                We speak English, Hindi, and Kannada.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#B8402A] shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-[#1F1A17] block">WhatsApp &amp; Phone</span>
                  <span className="text-[#6F655C]">+91 98765 43210</span>
                  <span className="text-[10px] text-emerald-700 block font-semibold">
                    Mon - Sat: 9:00 AM – 8:00 PM IST
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#B8402A] shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-[#1F1A17] block">Email Support</span>
                  <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-[#6F655C] hover:text-[#B8402A] transition">
                    {APP_CONFIG.supportEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#B8402A] shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-[#1F1A17] block">Headquarters</span>
                  <span className="text-[#6F655C]">
                    12, 100 Feet Road, Indiranagar, Pune, Karnataka 560038
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E7DFD3]">
              <Link
                href="/cafe-mocha"
                className="w-full py-2.5 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] hover:bg-[#EAE4DC] text-xs font-bold text-[#1F1A17] flex items-center justify-center gap-1.5 transition"
              >
                <span>View Sample Diner Menu (/cafe-mocha)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Contact Inquiry Form (7 cols) */}
          <div className="md:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[#E7DFD3] shadow-xs">
            <ContactForm />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic Technologies. Made in India.
        </div>
      </footer>
    </div>
  );
}