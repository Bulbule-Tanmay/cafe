"use client";

import { useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { slugify, isValidRestaurantSlug } from "@/lib/slug";
import { createRestaurantAction } from "../actions";

export function CreateRestaurantDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManual, setSlugManual] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [trialDays, setTrialDays] = useState(14);
  const [notes, setNotes] = useState("");

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!slugManual) {
      setSlug(slugify(val));
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlugManual(true);
    setSlug(slugify(e.target.value));
  };

  const slugValidation = slug ? isValidRestaurantSlug(slug) : { valid: true };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slugValidation.valid) {
      setError(slugValidation.error || "Invalid slug");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await createRestaurantAction({
      name,
      slug,
      owner_email: ownerEmail,
      city,
      phone,
      trial_days: trialDays,
      notes_internal: notes,
    });

    setLoading(false);

    if (res.success) {
      setIsOpen(false);
      setName("");
      setSlug("");
      setSlugManual(false);
      setOwnerEmail("");
      setCity("");
      setPhone("");
      setTrialDays(14);
      setNotes("");
    } else {
      setError(res.error || "Failed to create restaurant");
    }
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)} className="shrink-0">
        <Plus className="w-4 h-4 mr-1.5" />
        Add Restaurant
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-surface rounded-[12px] border border-line shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">
                  Onboard New Restaurant
                </h3>
                <p className="text-xs text-muted">
                  Create a tenant workspace and provision initial credentials.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              {error && (
                <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Restaurant Name *
                </label>
                <Input
                  required
                  value={name}
                  onChange={handleNameChange}
                  placeholder="e.g. Brew & Bean Coffee"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  URL Slug *
                </label>
                <div className="flex items-center">
                  <span className="h-10 px-3 flex items-center text-xs text-muted bg-[#F5F0E8] border border-r-0 border-line rounded-l-[8px]">
                    /
                  </span>
                  <input
                    required
                    type="text"
                    value={slug}
                    onChange={handleSlugChange}
                    placeholder="blue-tokai"
                    className="h-10 flex-1 px-3 text-xs font-mono border border-line rounded-r-[8px] bg-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                {!slugValidation.valid && (
                  <p className="mt-1 text-xs text-danger">{slugValidation.error}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Owner Email Address *
                </label>
                <Input
                  required
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="owner@restaurant.in"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    City
                  </label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Mumbai"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Phone
                  </label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Initial Free Trial Days
                </label>
                <Input
                  type="number"
                  min={1}
                  max={90}
                  value={trialDays}
                  onChange={(e) => setTrialDays(Number(e.target.value))}
                />
                <p className="text-[11px] text-muted mt-1">
                  Default: 14 days. Extensible manually after payment.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Internal Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Referred by partner, multi-outlet prospect..."
                  className="w-full rounded-[8px] border border-line bg-surface p-2.5 text-xs placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-line flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading || !slugValidation.valid}>
                  {loading && <Loader2 className="w-4 h-4 animate-spin mr-1.5" />}
                  Create Restaurant
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
