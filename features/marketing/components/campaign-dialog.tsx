"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import {
  Send,
  Clock,
  Sparkles,
  X,
  AlertCircle,
  Upload,
  CheckCircle2,
  Smartphone,
  Coffee,
  Loader2,
  Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import {
  createCampaignAction,
  getAudienceCountAction,
  uploadCampaignBannerAction,
  sendTestNotificationAction,
} from "../actions";
import { normalizeAndValidateDeepLink, type CampaignInput } from "../validations";

interface CampaignDialogProps {
  slug: string;
  restaurantName?: string;
  isOpen: boolean;
  onClose: () => void;
  subscriberCount: number;
}

const CAMPAIGN_TEMPLATES = [
  {
    id: "happy_hour",
    badge: "⚡ Happy Hour",
    title: "⚡ Happy Hour: 1+1 on Drinks!",
    message: "Beat the rush! Enjoy buy-1-get-1 on all specialty coffees & mocktails from 4 PM to 7 PM today.",
  },
  {
    id: "weekend",
    badge: "🎉 Weekend Offer",
    title: "🎉 Weekend Flat 20% Off",
    message: "Treat yourself this Saturday & Sunday. Enjoy 20% off on all dine-in orders with code WEEKEND20.",
  },
  {
    id: "new_item",
    badge: "✨ New Item",
    title: "✨ Fresh from the Kitchen!",
    message: "Introducing our new artisanal Woodfired Truffle Pizza & Hazelnut Cold Brew. Come taste it today!",
  },
  {
    id: "festival",
    badge: "🪔 Festive Treat",
    title: "🪔 Festive Celebration Treat",
    message: "Celebrate with us! Enjoy a complimentary handcrafted dessert on all orders above ₹499 this week.",
  },
];

export function CampaignDialog({
  slug,
  restaurantName = "Cryemic Cafe",
  isOpen,
  onClose,
  subscriberCount,
}: CampaignDialogProps) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [deepLink, setDeepLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [audience, setAudience] = useState<"all" | "recent_30" | "recent_60" | "vip">("all");
  const [audienceCount, setAudienceCount] = useState<number>(subscriberCount);
  const [scheduleMode, setScheduleMode] = useState<"now" | "scheduled">("now");
  const [scheduledAt, setScheduledAt] = useState("");
  const [ignoreQuietHours, setIgnoreQuietHours] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testSentMessage, setTestSentMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Confirm step state
  const [showConfirmStep, setShowConfirmStep] = useState(false);

  const inQuietHoursNow = useSyncExternalStore(
    subscribeTime,
    getQuietHoursSnapshot,
    getQuietHoursServerSnapshot
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

function subscribeTime() {
  return () => {};
}

function getQuietHoursSnapshot() {
  const istOffsetMs = 330 * 60 * 1000;
  const istHours = new Date(Date.now() + istOffsetMs).getUTCHours();
  return istHours >= 22 || istHours < 8;
}

function getQuietHoursServerSnapshot() {
  return false;
}

  // Fetch live audience size when audience changes
  useEffect(() => {
    if (!isOpen) return;
    let isCancelled = false;

    async function fetchAudienceSize() {
      try {
        const res = await getAudienceCountAction(slug, audience);
        if (!isCancelled && res.success && res.data) {
          setAudienceCount(res.data.count);
        }
      } catch {
        // Fallback to initial subscriber count
      }
    }

    fetchAudienceSize();
    return () => {
      isCancelled = true;
    };
  }, [slug, audience, isOpen]);

  if (!isOpen) return null;

  const handleApplyTemplate = (tmpl: (typeof CAMPAIGN_TEMPLATES)[0]) => {
    setTitle(tmpl.title);
    setMessage(tmpl.message);
    if (!deepLink) {
      setDeepLink(`/${slug}`);
    }
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadCampaignBannerAction(slug, formData);
      if (res.success && res.data?.publicUrl) {
        setImageUrl(res.data.publicUrl);
      } else {
        setError(res.error || "Failed to upload banner image");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload error");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSendTest = async () => {
    if (!title.trim() || !message.trim()) {
      setError("Please fill in a title and message before sending a test.");
      return;
    }

    setIsSendingTest(true);
    setError(null);
    setTestSentMessage(null);
    try {
      let currentEndpoint: string | undefined;
      if (typeof window !== "undefined" && "serviceWorker" in navigator && "Notification" in window) {
        if (Notification.permission === "granted") {
          const reg = await navigator.serviceWorker.getRegistration();
          const sub = reg ? await reg.pushManager.getSubscription() : null;
          if (sub?.endpoint) {
            currentEndpoint = sub.endpoint;
          }
        }
      }

      if (!currentEndpoint) {
        setError("Enable notifications on this device first so the test goes only to your phone/browser.");
        setIsSendingTest(false);
        return;
      }

      const res = await sendTestNotificationAction(
        slug,
        title.trim(),
        message.trim(),
        imageUrl || null,
        deepLink || null,
        currentEndpoint
      );
      if (res.success) {
        setTestSentMessage("Test notification sent! Check your notification tray.");
        setTimeout(() => setTestSentMessage(null), 6000);
      } else {
        setError(res.error || "Could not send test push notification.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Test push delivery failed");
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setError("Title and message are required.");
      return;
    }

    if (scheduleMode === "scheduled" && !scheduledAt) {
      setError("Please select a valid scheduled date and time.");
      return;
    }

    const linkCheck = normalizeAndValidateDeepLink(deepLink);
    if (!linkCheck.valid) {
      setError(linkCheck.error || "Only links on our own domain are allowed.");
      return;
    }

    // If immediate send, show confirmation step with exact audience count
    if (scheduleMode === "now") {
      setShowConfirmStep(true);
    } else {
      handleFinalExecute();
    }
  };

  const handleFinalExecute = async () => {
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
      ignore_quiet_hours: ignoreQuietHours,
    };

    try {
      const res = await createCampaignAction(slug, input);
      if (!res.success) {
        setError(res.error || "Failed to create campaign.");
        setIsSubmitting(false);
        setShowConfirmStep(false);
        return;
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
      setShowConfirmStep(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <Card className="max-w-3xl w-full border-line shadow-2xl animate-in fade-in zoom-in-95 duration-150 my-6">
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-line">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Campaign Composer & Push Broadcast
            </CardTitle>
            <CardDescription className="text-xs">
              Direct-to-lockscreen push notifications to regular customers. No per-message fees.
            </CardDescription>
          </div>
          <button onClick={onClose} className="text-muted hover:text-ink p-1">
            <X className="w-5 h-5" />
          </button>
        </CardHeader>

        <CardContent className="pt-4">
          {/* Confirmation Step Overlay Modal */}
          {showConfirmStep ? (
            <div className="space-y-5 py-4">
              <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  Confirm Broadcast Dispatch
                </div>
                <p className="text-xs text-ink/80">
                  You are about to broadcast this push notification to:
                </p>
                <div className="grid grid-cols-2 gap-3 bg-surface p-3 rounded-lg border border-line text-xs">
                  <div>
                    <span className="text-muted block text-[11px]">Selected Audience</span>
                    <strong className="text-ink capitalize">
                      {audience === "vip"
                        ? "VIP Regulars (3+ visits or ₹1k+ spent)"
                        : audience === "recent_30"
                        ? "Visited in last 30 days"
                        : audience === "recent_60"
                        ? "Visited in last 60 days"
                        : "All Subscribers"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-muted block text-[11px]">Exact Recipients</span>
                    <strong className="text-primary text-sm font-bold">
                      {audienceCount} subscriber{audienceCount === 1 ? "" : "s"}
                    </strong>
                  </div>
                </div>

                {inQuietHoursNow && !ignoreQuietHours && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-700 flex items-start gap-2">
                    <Moon className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong>Quiet Hours Protection Active (10 PM – 8 AM IST):</strong>
                      <p className="text-[11px] mt-0.5">
                        This campaign will be placed in the queue and auto-dispatched at 08:00 AM IST to respect sleeping customers.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Summary Lock-Screen Card */}
              <div className="p-3 rounded-xl bg-neutral-900 text-white max-w-sm mx-auto shadow-md">
                <div className="flex items-center justify-between text-[10px] text-neutral-400 mb-1.5">
                  <span className="flex items-center gap-1 font-medium">
                    <Coffee className="w-3 h-3 text-primary" />
                    {restaurantName}
                  </span>
                  <span>now</span>
                </div>
                <div className="text-xs font-bold text-white">{title || "Your Offer Title"}</div>
                <div className="text-[11px] text-neutral-300 mt-0.5 line-clamp-2">{message || "Your message preview..."}</div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-line">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowConfirmStep(false)}
                  disabled={isSubmitting}
                >
                  Back to Edit
                </Button>
                <Button
                  type="button"
                  onClick={handleFinalExecute}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Broadcasting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5" />
                      Confirm & Send Broadcast
                    </span>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleInitialSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs text-rose-600 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {testSentMessage && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-600 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{testSentMessage}</span>
                </div>
              )}

              {/* Ready-Made Templates Bar */}
              <div>
                <label className="block text-[11px] font-semibold text-muted mb-1.5 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  One-Tap Campaign Templates:
                </label>
                <div className="flex flex-wrap gap-2">
                  {CAMPAIGN_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl.id}
                      type="button"
                      onClick={() => handleApplyTemplate(tmpl)}
                      className="text-xs px-2.5 py-1 rounded-md border border-line bg-surface hover:border-primary/50 text-ink hover:text-primary transition"
                    >
                      {tmpl.badge}
                    </button>
                  ))}
                </div>
              </div>

              {/* Two-Column Layout: Form on Left, Live Lockscreen Preview on Right */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-5 pt-2">
                {/* Form Controls (3 cols) */}
                <div className="md:col-span-3 space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-ink">
                        Notification Title *
                      </label>
                      <span
                        className={`text-[10px] font-medium ${
                          title.length > 40 ? "text-amber-600" : "text-emerald-600"
                        }`}
                      >
                        {title.length}/80 chars {title.length <= 40 ? "(Ideal for mobile)" : "(May truncate)"}
                      </span>
                    </div>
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
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-ink">
                        Notification Message *
                      </label>
                      <span
                        className={`text-[10px] font-medium ${
                          message.length > 120 ? "text-amber-600" : "text-emerald-600"
                        }`}
                      >
                        {message.length}/250 chars {message.length <= 120 ? "(Optimal)" : "(Long text)"}
                      </span>
                    </div>
                    <textarea
                      required
                      rows={3}
                      maxLength={250}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Enjoy 20% off all orders this Saturday & Sunday. Use code WEEKEND20 at table checkout."
                      className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>

                  {/* Audience & Deep Link */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Target Audience
                      </label>
                      <select
                        value={audience}
                        onChange={(e) =>
                          setAudience(e.target.value as "all" | "recent_30" | "recent_60" | "vip")
                        }
                        className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <option value="all">All Subscribers ({audienceCount})</option>
                        <option value="recent_30">Visited in last 30 days</option>
                        <option value="recent_60">Visited in last 60 days</option>
                        <option value="vip">VIP Regulars (3+ visits / ₹1k+ spent)</option>
                      </select>
                      <span className="text-[10px] text-muted block mt-0.5">
                        Matched: {audienceCount} recipient{audienceCount === 1 ? "" : "s"}
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Deep Link (Optional)
                      </label>
                      <input
                        type="text"
                        value={deepLink}
                        onChange={(e) => setDeepLink(e.target.value)}
                        placeholder={`/${slug} or https://cryemic.in/${slug}`}
                        className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                    </div>
                  </div>

                  {/* Banner Image Upload or URL */}
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Banner Image (Optional)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://... or upload image"
                        className="flex-1 text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={handleImageFileChange}
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="shrink-0 text-xs"
                      >
                        {isUploading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        Upload
                      </Button>
                      {imageUrl && (
                        <button
                          type="button"
                          onClick={() => setImageUrl("")}
                          className="text-xs text-muted hover:text-rose-600 px-1"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live Lock-Screen Preview Card (2 cols) */}
                <div className="md:col-span-2 flex flex-col items-center justify-center p-4 bg-surface border border-line rounded-xl">
                  <div className="w-full flex items-center justify-between text-xs font-semibold text-muted mb-2">
                    <span className="flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-primary" />
                      Live Lockscreen Preview
                    </span>
                    <span className="text-[10px] text-muted">Android & iOS</span>
                  </div>

                  {/* Phone Simulator Frame */}
                  <div className="w-full max-w-[260px] bg-neutral-900 rounded-2xl p-3 border border-neutral-800 shadow-xl space-y-2 text-white">
                    <div className="flex items-center justify-between text-[10px] text-neutral-400 border-b border-neutral-800 pb-1.5">
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center text-[8px] font-black">
                          ☕
                        </div>
                        <span className="font-semibold text-neutral-200 truncate max-w-[120px]">
                          {restaurantName}
                        </span>
                      </div>
                      <span className="text-[9px]">now</span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-bold text-white leading-tight">
                        {title || "Weekend Flat 20% Off!"}
                      </div>
                      <div className="text-[11px] text-neutral-300 leading-snug line-clamp-3">
                        {message ||
                          "Enjoy 20% off all orders this Saturday & Sunday. Use code WEEKEND20 at table checkout."}
                      </div>
                    </div>

                    {imageUrl && (
                      <div className="mt-2 rounded-lg overflow-hidden bg-neutral-800 border border-neutral-700 h-24">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageUrl}
                          alt="Banner preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="pt-1.5 border-t border-neutral-800 flex justify-end">
                      <span className="text-[9px] text-primary font-semibold">
                        Tap to view offer &gt;
                      </span>
                    </div>
                  </div>

                  {/* Send Test to Me Button */}
                  <button
                    type="button"
                    onClick={handleSendTest}
                    disabled={isSendingTest || !title.trim() || !message.trim()}
                    className="mt-3 text-xs text-primary hover:underline font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {isSendingTest ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Send className="w-3 h-3" />
                    )}
                    Send Test Push to My Device
                  </button>
                </div>
              </div>

              {/* Quiet Hours Notice */}
              {inQuietHoursNow && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-700 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Moon className="w-3.5 h-3.5" />
                    Quiet Hours Active (10:00 PM – 08:00 AM IST)
                  </div>
                  <p className="text-[11px] text-amber-800/90 leading-relaxed">
                    By default, broadcasts sent during quiet hours are auto-delayed to 08:00 AM IST to prevent disturbing customers.
                  </p>
                  <label className="flex items-center gap-2 mt-1.5 text-xs text-ink font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ignoreQuietHours}
                      onChange={(e) => setIgnoreQuietHours(e.target.checked)}
                      className="rounded border-line text-primary focus:ring-primary"
                    />
                    <span>Override quiet hours and send immediately tonight</span>
                  </label>
                </div>
              )}

              {/* Schedule Mode */}
              <div className="space-y-2 pt-2 border-t border-line">
                <label className="block text-xs font-semibold text-ink">Dispatch Timing</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setScheduleMode("now")}
                    className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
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
                    className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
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
                      Select Date and Time (IST)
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
                  {scheduleMode === "now" ? "Review & Broadcast" : "Schedule Campaign"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
