"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UtensilsCrossed, Phone, Mail, MapPin, Check, Send, ArrowRight, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#E7DFD3] bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B8402A] flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-[#1F1A17]">
              DineFlow
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#6F655C]">
            <Link href="/" className="hover:text-[#1F1A17] transition-colors">
              Home
            </Link>
            <Link href="/pricing" className="hover:text-[#1F1A17] transition-colors">
              Pricing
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
            <Link href="/cafe-mocha/dashboard">
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520]">
                Live Demo
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-6 py-16 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17]">
            Get in touch with DineFlow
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
                  <span className="font-bold text-[#1F1A17] block">WhatsApp & Phone</span>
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
                  <span className="text-[#6F655C]">support@dineflow.in</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#B8402A] shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-[#1F1A17] block">Headquarters</span>
                  <span className="text-[#6F655C]">
                    12, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E7DFD3]">
              <Link
                href="/cafe-mocha/dashboard"
                className="w-full py-2.5 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] hover:bg-slate-100 text-xs font-bold text-[#1F1A17] flex items-center justify-center gap-1.5 transition"
              >
                <span>Try Demo Restaurant</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Contact Inquiry Form (7 cols) */}
          <div className="md:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[#E7DFD3] shadow-xs">
            {submitted ? (
              <div className="text-center py-12 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#1F1A17] font-display">
                  Thank you, {name}!
                </h3>
                <p className="text-xs text-[#6F655C] max-w-sm mx-auto">
                  We received your message. A member of our Indian onboarding team will WhatsApp or call you at <strong>{phone}</strong> within 2 hours.
                </p>
                <Button
                  onClick={() => setSubmitted(false)}
                  variant="outline"
                  size="sm"
                  className="text-xs font-bold"
                >
                  Send another inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#1F1A17] block mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ramesh Hegde"
                      className="w-full text-xs px-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1F1A17] block mb-1">
                      Restaurant / Café Name
                    </label>
                    <input
                      type="text"
                      required
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      placeholder="e.g. Third Wave Coffee Roasters"
                      className="w-full text-xs px-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#1F1A17] block mb-1">
                      WhatsApp / Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 98765 43210"
                      className="w-full text-xs px-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1F1A17] block mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Bengaluru, Mumbai, Delhi"
                      className="w-full text-xs px-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#1F1A17] block mb-1">
                    How can we help your restaurant?
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your seating capacity, current POS setup, or questions..."
                    className="w-full text-xs p-3 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full py-6 text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] shadow-sm flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Inquiry</span>
                </Button>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7DFD3] bg-white py-10 mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6F655C]">
          <div className="flex items-center gap-2 font-display font-bold text-[#1F1A17]">
            <div className="w-6 h-6 rounded-[6px] bg-[#B8402A] flex items-center justify-center text-white">
              <UtensilsCrossed className="w-3.5 h-3.5" />
            </div>
            DineFlow
          </div>
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="hover:text-[#1F1A17]">Pricing</Link>
            <Link href="/contact" className="hover:text-[#1F1A17]">Contact</Link>
            <Link href="/privacy" className="hover:text-[#1F1A17]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#1F1A17]">Terms of Service</Link>
          </div>
          <p>© 2026 DineFlow Technologies. Made in India.</p>
        </div>
      </footer>
    </div>
  );
}
