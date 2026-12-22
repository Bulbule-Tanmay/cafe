"use client";

import React, { useState } from "react";
import { Check, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ContactForm() {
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

  if (submitted) {
    return (
      <div className="text-center py-12 space-y-3">
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <Check className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-[#0f1a0c] font-display">
          Thank you, {name}!
        </h3>
        <p className="text-xs text-[#3b4836] max-w-sm mx-auto">
          We received your message. A member of our Indian onboarding team will reach out to you at <strong>{phone}</strong> within 2 business hours.
        </p>
        <Button
          onClick={() => setSubmitted(false)}
          variant="outline"
          size="sm"
          className="text-xs font-bold"
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-base font-bold font-display text-[#0f1a0c]">
          Send an inquiry
        </h3>
        <p className="text-xs text-[#3b4836]">
          Tell us about your outlet. We typically reply within 2 business hours.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0f1a0c] mb-1">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rahul Sharma"
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c] focus:outline-none focus:ring-1 focus:ring-[#167a00]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0f1a0c] mb-1">
            Café / Restaurant Name *
          </label>
          <input
            type="text"
            required
            value={restaurantName}
            onChange={(e) => setRestaurantName(e.target.value)}
            placeholder="e.g. Third Wave Roasters"
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c] focus:outline-none focus:ring-1 focus:ring-[#167a00]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0f1a0c] mb-1">
            WhatsApp / Mobile Number *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c] focus:outline-none focus:ring-1 focus:ring-[#167a00]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0f1a0c] mb-1">
            City *
          </label>
          <input
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Pune, Mumbai, Bengaluru"
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c] focus:outline-none focus:ring-1 focus:ring-[#167a00]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0f1a0c] mb-1">
          How can we help your café?
        </label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask us anything about Web Push setup, table QR ordering, Indian GST billing, or hardware compatibility..."
          className="w-full px-3 py-2 text-xs rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c] focus:outline-none focus:ring-1 focus:ring-[#167a00] resize-none"
        />
      </div>

      <Button
        type="submit"
        className="w-full py-2.5 text-xs font-bold bg-[#167a00] hover:bg-[#0f5c00] shadow-xs flex items-center justify-center gap-1.5"
      >
        <Send className="w-3.5 h-3.5" />
        <span>Submit Inquiry</span>
      </Button>

      <p className="text-[10px] text-center text-[#3b4836]">
        🔒 We respect your privacy. No spam or third-party marketing calls.
      </p>
    </form>
  );
}