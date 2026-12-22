import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ShieldCheck, Heart, Coffee, ArrowRight, Award, MapPin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd, buildOrganizationSchema } from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "About Cryemic | Independent Café Technology Made in India",
  description:
    "Learn about Cryemic's mission to help independent Indian cafés own their customer relationships through lock-screen Web Push marketing, 0% commission QR ordering, and GST billing.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `About Us | ${APP_CONFIG.name}`,
    description:
      "Cryemic was built in Pune to free independent Indian cafés from predatory commissions and expensive WhatsApp marketing fees.",
    url: `${APP_CONFIG.baseUrl}/about`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `About Us | ${APP_CONFIG.name}`,
    description:
      "Cryemic was built in Pune to free independent Indian cafés from predatory commissions and expensive WhatsApp marketing fees.",
  },
};

export default function AboutPage() {
  const breadcrumbItems = [{ name: "About", href: "/about" }];

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col font-sans">
      <JsonLd graph={buildOrganizationSchema()} />

      {/* Header */}
      <header className="border-b border-[#d7e3d0] bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#167a00] flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-[#0f1a0c]">
              {APP_CONFIG.name}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#3b4836]">
            <Link href="/" className="hover:text-[#0f1a0c] transition-colors">
              Home
            </Link>
            <Link href="/pricing" className="hover:text-[#0f1a0c] transition-colors">
              Pricing
            </Link>
            <Link href="/glossary" className="hover:text-[#0f1a0c] transition-colors">
              Glossary
            </Link>
            <Link href="/about" className="text-[#167a00] font-bold">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#0f1a0c] transition-colors">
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
              <Button size="sm" className="text-xs font-semibold bg-[#167a00] hover:bg-[#0f5c00] text-white shadow-xs">
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        {/* Hero Section */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#167a00]/10 border border-[#167a00]/20 text-[#167a00] text-xs font-bold">
            <Coffee className="w-3.5 h-3.5" />
            <span>Built in Pune for Independent Indian Food &amp; Beverage</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#0f1a0c] tracking-tight leading-tight">
            We help independent cafés own their customer relationships.
          </h1>

          <p className="text-sm text-[#3b4836]">
            Last updated: November 21, 2026 · Authored by Tanmay Bulbule, Founder
          </p>
        </section>

        {/* The Problem & Our Mission */}
        <section className="space-y-4 text-sm text-[#3b4836] leading-relaxed">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Why does Cryemic exist?
          </h2>
          <p>
            For years, independent Indian cafés, specialty coffee roasters, and bakeries faced an unfair choice: surrender 20% to 30% of their top-line revenue to food aggregator apps, or pay ₹0.75 to ₹0.90 per message sending promotional broadcasts on WhatsApp that frequently get their business numbers blocked.
          </p>
          <p>
            Big national restaurant chains solve this by spending crores to engineer and market proprietary mobile apps. But guests dining at an independent local coffee shop do not want to download a 60MB app and register with OTP just to order a cold brew or a croissant.
          </p>
          <p>
            Cryemic bridges this gap. By combining modern <strong>W3C Web Push notifications</strong> with frictionless <strong>mobile browser QR table ordering</strong>, we give every neighborhood café an owned lock-screen channel to their regular customers for ₹0 per message.
          </p>
        </section>

        {/* Core Principles */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Our Operating Principles
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-[#d7e3d0] shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base text-[#0f1a0c]">
                Zero Fake Reviews or Stats
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                We refuse to fabricate customer logos, fake review ratings, or inflated vanity metrics. We are building Cryemic alongside our founding cohort of authentic Indian café partners.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#d7e3d0] shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#167a00]/10 text-[#167a00] flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base text-[#0f1a0c]">
                0% Commission Forever
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                We believe software should be charged as predictable software, not as an extortionate tax on your culinary talent. One flat ₹499/month subscription; zero percentage fees.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#d7e3d0] shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base text-[#0f1a0c]">
                Strict Data Isolation
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                Your customer subscriber list and order history belong 100% to your restaurant. Built on PostgreSQL Row-Level Security, your diner records are never aggregated or resold.
              </p>
            </div>
          </div>
        </section>

        {/* Founder Bio */}
        <section className="bg-white p-8 rounded-3xl border border-[#d7e3d0] shadow-xs space-y-6">
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#167a00]">
              Founder &amp; Architecture
            </span>
            <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
              Behind Cryemic
            </h2>
          </div>

          <div className="space-y-4 text-xs text-[#3b4836] leading-relaxed">
            <p>
              Cryemic is built and run in Pune by <strong>{APP_CONFIG.founder.name}</strong>, a software engineer building tools for independent Indian cafés.
            </p>
            <p>
              Every line of code — from the millisecond-latency order state machine to the tolerant AI bulk menu digitization wizard — is designed to solve real-world countertop friction during peak morning and weekend rushes.
            </p>
            <div className="p-4 rounded-xl bg-[#eef7e7] border border-[#d7e3d0] text-xs text-[#3b4836]">
              Cryemic is an independent product and is not yet a registered company. Company registration and GST details will be published here once they are in place.
            </div>
          </div>

          <div className="pt-4 border-t border-[#d7e3d0] flex flex-wrap items-center gap-6 text-xs text-[#3b4836]">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#167a00]" />
              <span>Pune, Maharashtra, India</span>
            </span>
            <a
              href={APP_CONFIG.founder.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-semibold"
            >
              LinkedIn
            </a>
            <a
              href={APP_CONFIG.founder.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-semibold"
            >
              GitHub
            </a>
            <a
              href={`mailto:${APP_CONFIG.supportEmail}`}
              className="flex items-center gap-1.5 text-primary hover:underline font-semibold"
            >
              <Mail className="w-4 h-4" />
              <span>{APP_CONFIG.supportEmail}</span>
            </a>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center space-y-4 pt-6">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Build an owned channel to your regulars today
          </h2>
          <p className="text-xs text-[#3b4836] max-w-md mx-auto">
            Experience the diner QR ordering flow and live kitchen tickets on our demo café menu.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/signup">
              <Button className="w-full sm:w-auto text-xs font-bold bg-[#167a00] hover:bg-[#0f5c00] text-white shadow-xs">
                Start ₹499/mo Plan
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/cafe-mocha" target="_blank">
              <Button variant="outline" className="w-full sm:w-auto text-xs font-bold border-[#d7e3d0]">
                Try Demo Menu (/cafe-mocha)
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#d7e3d0] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#3b4836]">
          © 2026 Cryemic. Made in India.
        </div>
      </footer>
    </div>
  );
}