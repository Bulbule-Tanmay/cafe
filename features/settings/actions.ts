"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { withRestaurantAuth, ActionResult } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { logAuditEvent } from "@/lib/audit";
import {
  ProfileSettingsSchema,
  BillingTaxSettingsSchema,
  PaymentSettingsSchema,
  ReceiptSettingsSchema,
  OperationsSettingsSchema,
  RoundupRewardSettingsSchema,
  TakeawayDiscoverySettingsSchema,
  GeofenceSettingsSchema,
  type ProfileSettingsInput,
  type BillingTaxSettingsInput,
  type PaymentSettingsInput,
  type ReceiptSettingsInput,
  type OperationsSettingsInput,
  type RoundupRewardSettingsInput,
  type TakeawayDiscoverySettingsInput,
  type GeofenceSettingsInput,
} from "./validations";
import { geocodeAddressNominatim } from "@/lib/geo";

/**
 * Updates restaurant profile and physical address.
 * Role required: owner
 */
export async function updateProfileSettingsAction(
  restaurantSlug: string,
  input: ProfileSettingsInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const parsed = ProfileSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { name, phone, address, city, state, pincode, cuisine } = parsed.data;

    const { error } = await supabase
      .from("restaurants")
      .update({
        name,
        phone: phone || null,
        address: address || null,
        city: city || null,
        state: state || null,
        pincode: pincode || null,
        cuisine,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    if (error) {
      console.error("Profile update error:", error);
      return { success: false, error: error.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "settings.profile_updated",
      entity: "restaurants",
      entityId: restaurant.id,
      meta: { name, phone, city },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/settings`);
    revalidatePath(`/${restaurantSlug}`);
    revalidateTag(`settings-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`settings-${restaurant.id}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Updates GST tax parameters and invoice display settings.
 * Role required: owner
 */
export async function updateBillingTaxSettingsAction(
  restaurantSlug: string,
  input: BillingTaxSettingsInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const parsed = BillingTaxSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { gst_enabled, gstin, gst_rate, prices_include_gst } = parsed.data;

    const { error } = await supabase
      .from("restaurants")
      .update({
        gst_enabled,
        gstin: gstin || null,
        gst_rate,
        prices_include_gst,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "settings.tax_updated",
      entity: "restaurants",
      entityId: restaurant.id,
      meta: { gst_enabled, gstin, gst_rate, prices_include_gst },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/settings`);
    revalidatePath(`/${restaurantSlug}/dashboard/billing`);
    revalidateTag(`settings-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`settings-${restaurant.id}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Updates UPI payment details for customer on-receipt QR payments.
 * Role required: owner
 */
export async function updatePaymentSettingsAction(
  restaurantSlug: string,
  input: PaymentSettingsInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const parsed = PaymentSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { upi_id } = parsed.data;

    const { error } = await supabase
      .from("restaurants")
      .update({
        upi_id: upi_id || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "settings.payments_updated",
      entity: "restaurants",
      entityId: restaurant.id,
      meta: { upi_id },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/settings`);
    revalidateTag(`settings-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`settings-${restaurant.id}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Updates thermal receipt branding, notes, and maximum discount percentage limits.
 * Role required: owner
 */
export async function updateReceiptSettingsAction(
  restaurantSlug: string,
  input: ReceiptSettingsInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const parsed = ReceiptSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { receipt_header, receipt_footer, max_discount_percent } = parsed.data;

    const { error } = await supabase
      .from("restaurants")
      .update({
        receipt_header: receipt_header || null,
        receipt_footer: receipt_footer || null,
        max_discount_percent,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "settings.receipts_updated",
      entity: "restaurants",
      entityId: restaurant.id,
      meta: { max_discount_percent },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/settings`);
    revalidateTag(`settings-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`settings-${restaurant.id}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Updates operational order acceptance mode and daily operating hours.
 * Role required: owner
 */
export async function updateOperationsSettingsAction(
  restaurantSlug: string,
  input: OperationsSettingsInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const parsed = OperationsSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { order_acceptance_mode, opening_hours } = parsed.data;

    const { error } = await supabase
      .from("restaurants")
      .update({
        order_acceptance_mode,
        opening_hours,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "settings.operations_updated",
      entity: "restaurants",
      entityId: restaurant.id,
      meta: { order_acceptance_mode },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/settings`);
    revalidatePath(`/${restaurantSlug}`);
    revalidateTag(`settings-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`settings-${restaurant.id}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Updates restaurant round-up rewards settings (enabled, cap max ₹9, expiry days, daily ceiling).
 * Role required: owner, manager
 */
export async function updateRoundupRewardSettingsAction(
  restaurantSlug: string,
  input: RoundupRewardSettingsInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, user, supabase }) => {
    const parsed = RoundupRewardSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { roundup_enabled, roundup_max_inr, roundup_expiry_days, roundup_daily_limit_per_phone } = parsed.data;

    const { error } = await supabase
      .from("restaurants")
      .update({
        roundup_enabled,
        roundup_max_inr,
        roundup_expiry_days,
        roundup_daily_limit_per_phone,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "settings.roundup_updated",
      entity: "restaurants",
      entityId: restaurant.id,
      meta: { roundup_enabled, roundup_max_inr, roundup_expiry_days },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/settings`);
    revalidatePath(`/${restaurantSlug}/dashboard/billing`);
    revalidateTag(`settings-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`settings-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Updates takeaway order acceptance, prep time, and public directory listing.
 * Role required: owner, manager
 */
export async function updateTakeawayDiscoverySettingsAction(
  restaurantSlug: string,
  input: TakeawayDiscoverySettingsInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, user, supabase }) => {
    const parsed = TakeawayDiscoverySettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { is_listed, accepts_takeaway, takeaway_prep_min, lat, lng } = parsed.data;

    const { error } = await supabase
      .from("restaurants")
      .update({
        is_listed,
        accepts_takeaway,
        takeaway_prep_min,
        lat: lat ?? null,
        lng: lng ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "settings.takeaway_discovery_updated",
      entity: "restaurants",
      entityId: restaurant.id,
      meta: { is_listed, accepts_takeaway, takeaway_prep_min, lat, lng },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/settings`);
    revalidatePath(`/explore`);
    if (restaurant.city) {
      revalidatePath(`/explore/${restaurant.city.toLowerCase()}`);
    }
    revalidateTag(`settings-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`settings-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Geocodes the restaurant's stored physical address via OpenStreetMap Nominatim.
 * Strictly respects 1 request/second and caches results.
 * Role required: owner, manager
 */
export async function geocodeRestaurantAddressAction(
  restaurantSlug: string
): Promise<ActionResult<{ lat: number; lng: number; displayName: string }>> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, user, supabase }) => {
    const { data: current, error: fetchErr } = await supabase
      .from("restaurants")
      .select("address, city, state, pincode")
      .eq("id", restaurant.id)
      .single();

    if (fetchErr || !current) {
      return { success: false, error: "Failed to load restaurant address details." };
    }

    const geocoded = await geocodeAddressNominatim({
      address: current.address,
      city: current.city,
      state: current.state,
      pincode: current.pincode,
    });

    if (!geocoded) {
      return {
        success: false,
        error:
          "Could not locate address coordinates. Please ensure address and city/pincode are accurate, or enter coordinates manually.",
      };
    }

    const { error: updateErr } = await supabase
      .from("restaurants")
      .update({
        lat: geocoded.lat,
        lng: geocoded.lng,
        geo_verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    if (updateErr) {
      return { success: false, error: updateErr.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "settings.address_geocoded",
      entity: "restaurants",
      entityId: restaurant.id,
      meta: { lat: geocoded.lat, lng: geocoded.lng, displayName: geocoded.displayName },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/settings`);
    revalidatePath(`/explore`);
    revalidateTag(`settings-${restaurantSlug}`, { expire: 0 });
    return { success: true, data: geocoded };
  });
}

/**
 * Updates dine-in geofence guard and QR ordering pause settings.
 * Role required: owner, manager.
 * Uses scoped admin client after withRestaurantAuth because restaurants UPDATE RLS is owner-only.
 */
export async function updateGeofenceSettingsAction(
  restaurantSlug: string,
  input: GeofenceSettingsInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, user }) => {
    const parsed = GeofenceSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { lat, lng, geofence_radius_m, geofence_enabled, qr_ordering_paused } = parsed.data;

    if (geofence_enabled && (lat === null || lng === null)) {
      return {
        success: false,
        error: "Save your café's latitude and longitude before enabling the geofence.",
      };
    }

    const admin = createAdminClient();
    const { error } = await admin
      .from("restaurants")
      .update({
        lat,
        lng,
        geofence_radius_m,
        geofence_enabled,
        qr_ordering_paused,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "settings.geofence_updated",
      entity: "restaurants",
      entityId: restaurant.id,
      meta: { geofence_radius_m, geofence_enabled, qr_ordering_paused, has_coords: lat !== null && lng !== null },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/settings`);
    revalidatePath(`/${restaurantSlug}`);
    revalidateTag(`settings-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`settings-${restaurant.id}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
    revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

