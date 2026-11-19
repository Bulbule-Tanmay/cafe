"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { APP_CONFIG } from "@/lib/config";
import { slugify, isValidRestaurantSlug } from "@/lib/slug";
import { validateReturnUrl } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { sendWelcomeEmail } from "@/lib/email";
import {
  LoginSchema,
  SignupSchema,
  ResetPasswordSchema,
  type LoginInput,
  type SignupInput,
  type ResetPasswordInput,
} from "./validations";

/**
 * Signs in a user using Supabase Auth with email and password.
 * Validates and preserves safe returnUrl.
 */
export async function loginAction(
  input: LoginInput
): Promise<ActionResult<{ returnUrl: string }>> {
  const parsed = LoginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid credentials",
    };
  }

  const { email, password, returnUrl } = parsed.data;
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      success: false,
      error: "Invalid email or password. Please verify and try again.",
    };
  }

  // 1. Determine destination URL safely
  const sanitizedReturn = validateReturnUrl(returnUrl);
  if (sanitizedReturn && sanitizedReturn !== "/") {
    return { success: true, data: { returnUrl: sanitizedReturn } };
  }

  // 2. Check if super admin
  const { data: adminMembership } = await supabase
    .from("memberships")
    .select("role")
    .eq("user_id", data.user.id)
    .eq("role", "super_admin")
    .eq("is_active", true)
    .maybeSingle();

  if (adminMembership) {
    return { success: true, data: { returnUrl: "/admin" } };
  }

  // 3. Find default restaurant membership
  const { data: membership } = await supabase
    .from("memberships")
    .select("restaurant:restaurants(slug)")
    .eq("user_id", data.user.id)
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const restaurantSlug = (membership?.restaurant as { slug?: string } | null)?.slug;
  if (restaurantSlug) {
    return { success: true, data: { returnUrl: `/${restaurantSlug}/dashboard` } };
  }

  return { success: true, data: { returnUrl: "/admin" } };
}

/**
 * Signs out the current user and clears any support impersonation sessions.
 */
export async function logoutAction(): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();

    const cookieStore = await cookies();
    cookieStore.delete(APP_CONFIG.impersonationCookieName);
  } catch (err) {
    console.error("Sign-out error:", err);
  }

  redirect("/login");
}

/**
 * Self-serve registration for new restaurant owners.
 * Provisions: user -> restaurant (status: 'pending') -> owner membership -> initial starter menu category and table.
 */
export async function signupAction(
  input: SignupInput
): Promise<ActionResult<{ slug: string; returnUrl: string }>> {
  const parsed = SignupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Validation failed",
    };
  }

  const { email, password, restaurantName, slug: customSlug } = parsed.data;

  // 1. Generate & validate slug
  const targetSlug = slugify(customSlug || restaurantName);
  const slugValidation = isValidRestaurantSlug(targetSlug);
  if (!slugValidation.valid) {
    return {
      success: false,
      error: slugValidation.error || "Restaurant name cannot be converted to a valid URL slug.",
    };
  }

  const adminClient = createAdminClient();

  // Check slug uniqueness
  const { data: existingRestaurant } = await adminClient
    .from("restaurants")
    .select("id")
    .eq("slug", targetSlug)
    .maybeSingle();

  if (existingRestaurant) {
    return {
      success: false,
      error: `The URL slug '${targetSlug}' is already taken. Please choose another name or custom slug.`,
    };
  }

  // 2. Create Supabase Auth user via admin client
  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authError || !authData.user) {
    return {
      success: false,
      error: authError?.message || "Failed to create user account.",
    };
  }

  const userId = authData.user.id;
  let createdRestaurantId: string | null = null;

  try {
    // 3. Provision Restaurant in 'pending' status (NO trial)
    const { data: restaurant, error: restError } = await adminClient
      .from("restaurants")
      .insert({
        name: restaurantName,
        slug: targetSlug,
        plan_status: "pending",
        trial_ends_at: null,
        active_until: null,
        gst_enabled: true,
        gst_rate: 5.0,
        prices_include_gst: false,
        order_acceptance_mode: "manual",
      })
      .select("id, slug")
      .single();

    if (restError || !restaurant) {
      throw new Error(restError?.message || "Failed to create restaurant profile.");
    }
    createdRestaurantId = restaurant.id;

    // 4. Create Owner Membership
    const { error: memError } = await adminClient.from("memberships").insert({
      user_id: userId,
      restaurant_id: restaurant.id,
      role: "owner",
      is_active: true,
    });

    if (memError) {
      throw new Error(memError.message || "Failed to assign owner membership.");
    }

    // 5. Seed initial starter category and table
    const { data: category } = await adminClient
      .from("categories")
      .insert({
        restaurant_id: restaurant.id,
        name: "Beverages",
        sort_order: 1,
        is_active: true,
      })
      .select("id")
      .single();

    if (category) {
      await adminClient.from("menu_items").insert({
        restaurant_id: restaurant.id,
        category_id: category.id,
        name: "Special Coffee",
        description: "Freshly brewed house blend coffee.",
        price: 99.0,
        is_veg: true,
        is_available: true,
      });
    }

    await adminClient.from("dining_tables").insert({
      restaurant_id: restaurant.id,
      label: "Table 1",
      slug: "table-1",
      seats: 4,
      is_active: true,
    });

    // 6. Record audit log
    await adminClient.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: userId,
      action: "restaurant_self_serve_registered",
      entity: "restaurants",
      entity_id: restaurant.id,
      meta: { email, slug: targetSlug, status: "pending" },
    });

    // 7. Dispatch Transactional Welcome Email
    try {
      await sendWelcomeEmail({
        to: email,
        restaurantName,
        slug: targetSlug,
      });
    } catch (emailErr) {
      console.warn("Welcome email notice:", emailErr);
    }

    return {
      success: true,
      data: {
        slug: restaurant.slug,
        returnUrl: `/${restaurant.slug}/dashboard`,
      },
    };
  } catch (err: unknown) {
    // Clean up orphan resources on failure
    if (createdRestaurantId) {
      await adminClient.from("restaurants").delete().eq("id", createdRestaurantId);
    }
    await adminClient.auth.admin.deleteUser(userId);

    const message = err instanceof Error ? err.message : "Failed to complete restaurant setup.";
    return { success: false, error: message };
  }
}

/**
 * Sends a password reset email via Supabase Auth.
 */
export async function resetPasswordAction(
  input: ResetPasswordInput
): Promise<ActionResult<void>> {
  const parsed = ResetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid email address",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${APP_CONFIG.baseUrl}/login?reset=sent`,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to send reset email";
    return { success: false, error: message };
  }
}
