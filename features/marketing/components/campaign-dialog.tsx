"use client";

import { useState } from "react";
import { Send, Clock, Sparkles, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { createCampaignAction } from "../actions";
import type { CampaignInput } from "../validations";

interface CampaignDialogProps {
  slug: string;
  isOpen: boolean;
  onClose: () => void;
  subscriberCount: number;
}

export function CampaignDialog({
  slug,
  isOpen,
  onClose,
  subscriberCount,
}: CampaignDialogProps) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [deepLink, setDeepLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [audience, setAudience] = useState<"all" | "recent_30" | "recent_60" | "vip">("all");
  const [scheduleMode, setScheduleMode] = useState<"now" | "scheduled">("now");
  const [scheduledAt, setScheduledAt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const input: CampaignInput = {
      title: title.trim(),
      message: message.trim(),
      deep_link: deepLink.trim() || null,
      image_url: imageUrl.trim() || null,
      audience,
      schedule_mode: scheduleMode,
      scheduled_at: scheduleMode === "scheduled" ? scheduledAt : null,
    };

    try {
      const res = await createCampaignAction(slug, input);
      if (!res.success) {
        setError(res.error || "Failed to create campaign.");
        setIsSubmitting(false);
        return;
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <Card className="max-w-lg w-full border-line shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-line">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              New Marketing Push Campaign
            </CardTitle>
            <CardDescription className="text-xs">
              Reach {subscriberCount} active web push subscriber{subscriberCount === 1 ? "" : "s"}.
            </CardDescription>
          </div>
          <button onClick={onClose} className="text-muted hover:text-ink p-1">
            <X className="w-5 h-5" />
          </button>
        </CardHeader>
        <CardContent className="pt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs text-rose-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Notification Title *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weekend Flat 20% Off!"
                className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Notification Message *
              </label>
              <textarea
                required
                rows={3}
                maxLength={250}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Craving fresh woodfired pizza? Enjoy 20% off all orders this Saturday & Sunday. Use code WEEKEND20."
                className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <span className="text-[10px] text-muted block text-right">
                {message.length}/250 characters
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Target Audience
                </label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as "all" | "recent_30" | "recent_60" | "vip")}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="all">All Subscribers ({subscriberCount})</option>
                  <option value="recent_30">Visited in last 30 days</option>
                  <option value="recent_60">Visited in last 60 days</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Deep Link URL (Optional)
                </label>
                <input
                  type="text"
                  value={deepLink}
                  onChange={(e) => setDeepLink(e.target.value)}
                  placeholder={`/${slug}`}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Banner Image URL (Optional)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/banner.jpg"
                className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            {/* Schedule Mode */}
            <div className="space-y-2 pt-2 border-t border-line">
              <label className="block text-xs font-semibold text-ink">Dispatch Timing</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setScheduleMode("now")}
                  className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    scheduleMode === "now"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-line bg-surface text-muted hover:text-ink"
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Immediately
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleMode("scheduled")}
                  className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    scheduleMode === "scheduled"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-line bg-surface text-muted hover:text-ink"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Schedule for Later
                </button>
              </div>

              {scheduleMode === "scheduled" && (
                <div className="pt-2">
                  <label className="block text-xs font-medium text-muted mb-1">
                    Select Date and Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-line">
              <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || !title.trim() || !message.trim()}>
                {isSubmitting
                  ? "Processing..."
                  : scheduleMode === "now"
                  ? "Broadcast Now"
                  : "Schedule Campaign"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
