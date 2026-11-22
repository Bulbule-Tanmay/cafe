import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  sendTrialEndingSoonEmail,
  sendTrialPreDebitNoticeEmail,
} from "@/lib/email";

export const dynamic = "force-dynamic";

/**
 * Daily Auto-Lock and Subscription Lifecycle Job for Cryemic.
 * Safety-net cron that:
 * 1. Locks active/past_due restaurants when active_until has expired.
 * 2. Locks trialing restaurants when trial_ends_at has expired without renewal.
 * 3. Dispatches trial lifecycle courtesy emails (Day 4: 3 days left, Day 6: pre-debit notice).
 * Secured via Bearer token: Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request: Request) {
  try {
    // 1. Verify Authorization Bearer token
    const authHeader = request.headers.get("Authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error("CRON_SECRET is not configured in environment");
      return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
    }

    const expectedHeader = `Bearer ${cronSecret}`;
    if (!authHeader || authHeader !== expectedHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();

    // 2. Lock expired active or past_due restaurants
    const { data: expiredActive } = await supabase
      .from("restaurants")
      .select("id, name, slug, plan_status, active_until")
      .in("plan_status", ["active", "past_due"])
      .not("active_until", "is", null)
      .lt("active_until", nowIso);

    const lockedSlugs: string[] = [];

    if (expiredActive && expiredActive.length > 0) {
      for (const rest of expiredActive) {
        await supabase
          .from("restaurants")
          .update({ plan_status: "expired", updated_at: nowIso })
          .eq("id", rest.id);

        await supabase.from("audit_log").insert({
          restaurant_id: rest.id,
          action: "plan_auto_locked",
          entity: "restaurants",
          entity_id: rest.id,
          meta: {
            previous_status: rest.plan_status,
            active_until: rest.active_until,
            timestamp: nowIso,
          },
        });

        lockedSlugs.push(rest.slug);
      }
    }

    // 3. Lock expired trialing restaurants
    const { data: expiredTrials } = await supabase
      .from("restaurants")
      .select("id, name, slug, plan_status, trial_ends_at")
      .eq("plan_status", "trialing")
      .not("trial_ends_at", "is", null)
      .lt("trial_ends_at", nowIso);

    const lockedTrialSlugs: string[] = [];

    if (expiredTrials && expiredTrials.length > 0) {
      for (const rest of expiredTrials) {
        await supabase
          .from("restaurants")
          .update({ plan_status: "expired", updated_at: nowIso })
          .eq("id", rest.id);

        await supabase.from("audit_log").insert({
          restaurant_id: rest.id,
          action: "trial_auto_locked",
          entity: "restaurants",
          entity_id: rest.id,
          meta: {
            previous_status: "trialing",
            trial_ends_at: rest.trial_ends_at,
            timestamp: nowIso,
          },
        });

        lockedTrialSlugs.push(rest.slug);
      }
    }

    // 4. Trial Lifecycle Notifications: Day 4 and Day 6 Pre-Debit Notices
    const { data: activeTrials } = await supabase
      .from("restaurants")
      .select("id, name, slug, trial_ends_at")
      .eq("plan_status", "trialing")
      .not("trial_ends_at", "is", null)
      .gte("trial_ends_at", nowIso);

    let remindersSent = 0;

    if (activeTrials && activeTrials.length > 0) {
      for (const rest of activeTrials) {
        if (!rest.trial_ends_at) continue;
        const msRemaining = new Date(rest.trial_ends_at).getTime() - nowMs;
        const hoursRemaining = msRemaining / (1000 * 60 * 60);

        // Fetch owner email
        const { data: ownerMembership } = await supabase
          .from("memberships")
          .select("user_id")
          .eq("restaurant_id", rest.id)
          .eq("role", "owner")
          .limit(1)
          .maybeSingle();

        if (!ownerMembership) continue;
        const { data: ownerUser } = await supabase.auth.admin.getUserById(ownerMembership.user_id);
        const ownerEmail = ownerUser?.user?.email;
        if (!ownerEmail) continue;

        // Fetch subscription plan price
        const { data: sub } = await supabase
          .from("subscriptions")
          .select("plans(price_inr)")
          .eq("restaurant_id", rest.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        const planRaw = sub?.plans;
        const planObj = Array.isArray(planRaw) ? planRaw[0] : planRaw;
        const planPrice = planObj && typeof planObj === "object" && "price_inr" in planObj ? Number(planObj.price_inr) : 499;

        // Condition A: Day 6 Pre-Debit Courtesy Notice (within 24 hours of trial end)
        if (hoursRemaining <= 24 && hoursRemaining > 0) {
          const { data: alreadySent } = await supabase
            .from("audit_log")
            .select("id")
            .eq("restaurant_id", rest.id)
            .eq("action", "trial_pre_debit_notice_sent")
            .maybeSingle();

          if (!alreadySent) {
            await sendTrialPreDebitNoticeEmail({
              to: ownerEmail,
              restaurantName: rest.name,
              slug: rest.slug,
              chargeDate: new Date(rest.trial_ends_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
              amountInr: planPrice,
            });

            await supabase.from("audit_log").insert({
              restaurant_id: rest.id,
              action: "trial_pre_debit_notice_sent",
              entity: "restaurants",
              entity_id: rest.id,
              meta: { hoursRemaining, timestamp: nowIso },
            });
            remindersSent++;
          }
        }
        // Condition B: Day 4 Reminder (between 24 and 72 hours of trial end)
        else if (hoursRemaining <= 72 && hoursRemaining > 24) {
          const { data: alreadySent } = await supabase
            .from("audit_log")
            .select("id")
            .eq("restaurant_id", rest.id)
            .eq("action", "trial_day4_reminder_sent")
            .maybeSingle();

          if (!alreadySent) {
            const daysRemaining = Math.max(1, Math.round(hoursRemaining / 24));
            await sendTrialEndingSoonEmail({
              to: ownerEmail,
              restaurantName: rest.name,
              slug: rest.slug,
              daysRemaining,
              trialEndsAt: new Date(rest.trial_ends_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
              amountInr: planPrice,
            });

            await supabase.from("audit_log").insert({
              restaurant_id: rest.id,
              action: "trial_day4_reminder_sent",
              entity: "restaurants",
              entity_id: rest.id,
              meta: { hoursRemaining, daysRemaining, timestamp: nowIso },
            });
            remindersSent++;
          }
        }
      }
    }

    return NextResponse.json({
      status: "success",
      lockedActiveCount: lockedSlugs.length,
      lockedActiveSlugs: lockedSlugs,
      lockedTrialCount: lockedTrialSlugs.length,
      lockedTrialSlugs: lockedTrialSlugs,
      remindersSent,
      executedAt: nowIso,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
