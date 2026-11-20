"use server";

import { revalidatePath } from "next/cache";
import { withRestaurantAuth, ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { createAdminClient } from "@/lib/supabase/admin";
import { APP_CONFIG } from "@/lib/config";
import { sendStaffInviteEmail } from "@/lib/email";
import {
  InviteStaffSchema,
  UpdateStaffRoleSchema,
  ToggleStaffStatusSchema,
  type InviteStaffInput,
  type UpdateStaffRoleInput,
  type ToggleStaffStatusInput,
} from "./validations";

/**
 * Invites a new team member to the restaurant by email.
 * Role required: owner
 */
export async function inviteStaffAction(
  restaurantSlug: string,
  input: InviteStaffInput
): Promise<ActionResult<{ membershipId: string }>> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const parsed = InviteStaffSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { email, role } = parsed.data;
    const admin = createAdminClient();

    // 1. Check if user already has an active membership in this restaurant
    const { data: existingMemberships } = await admin
      .from("memberships")
      .select("id, user_id, is_active")
      .eq("restaurant_id", restaurant.id);

    // Fetch existing user by email
    const { data: usersList } = await admin.auth.admin.listUsers();
    let targetUser = usersList?.users?.find((u) => u.email?.toLowerCase() === email);

    if (targetUser && existingMemberships) {
      const alreadyMember = existingMemberships.find((m) => m.user_id === targetUser?.id);
      if (alreadyMember) {
        return {
          success: false,
          error: "This user is already a team member of this restaurant.",
        };
      }
    }

    // 2. If user doesn't exist, create an invited user in Supabase Auth
    if (!targetUser) {
      const { data: inviteData, error: inviteErr } = await admin.auth.admin.inviteUserByEmail(
        email,
        {
          redirectTo: `${APP_CONFIG.baseUrl}/login?invite=accepted`,
        }
      );

      if (inviteErr || !inviteData.user) {
        // Fallback: create user with temporary signup
        const { data: createdUser, error: createErr } = await admin.auth.admin.createUser({
          email,
          email_confirm: true,
        });

        if (createErr || !createdUser.user) {
          return { success: false, error: createErr?.message || "Failed to create staff account" };
        }
        targetUser = createdUser.user;
      } else {
        targetUser = inviteData.user;
      }
    }

    // 3. Create membership record
    const { data: newMem, error: memError } = await supabase
      .from("memberships")
      .insert({
        user_id: targetUser.id,
        restaurant_id: restaurant.id,
        role,
        is_active: true,
      })
      .select("id")
      .single();

    if (memError || !newMem) {
      return { success: false, error: memError?.message || "Failed to create membership record" };
    }

    // 4. Dispatch transactional invitation email
    const inviteUrl = `${APP_CONFIG.baseUrl}/login?returnUrl=/${restaurant.slug}/dashboard`;
    await sendStaffInviteEmail({
      to: email,
      restaurantName: restaurant.name,
      role,
      inviteUrl,
    });

    // 5. Audit log
    await supabase.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: "staff.invited",
      entity: "memberships",
      entity_id: newMem.id,
      meta: { email, role, targetUserId: targetUser.id },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/staff`);
    return { success: true, data: { membershipId: newMem.id } };
  });
}

/**
 * Updates a staff member's operational role.
 * Role required: owner
 */
export async function updateStaffRoleAction(
  restaurantSlug: string,
  input: UpdateStaffRoleInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const parsed = UpdateStaffRoleSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { membershipId, role } = parsed.data;

    // Check target membership
    const { data: targetMem, error: findErr } = await supabase
      .from("memberships")
      .select("id, role, restaurant_id")
      .eq("id", membershipId)
      .eq("restaurant_id", restaurant.id)
      .single();

    if (findErr || !targetMem) {
      return { success: false, error: "Staff member not found in this restaurant." };
    }

    // If target is currently an owner, verify there is at least one other active owner
    if (targetMem.role === "owner") {
      const { data: owners } = await supabase
        .from("memberships")
        .select("id")
        .eq("restaurant_id", restaurant.id)
        .eq("role", "owner")
        .eq("is_active", true);

      if (!owners || owners.length <= 1) {
        return { success: false, error: "Cannot change role of the last active restaurant owner." };
      }
    }

    const { error: updateError } = await supabase
      .from("memberships")
      .update({ role, updated_at: new Date().toISOString() })
      .eq("id", membershipId);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    await supabase.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: "staff.role_updated",
      entity: "memberships",
      entity_id: membershipId,
      meta: { previousRole: targetMem.role, newRole: role },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/staff`);
    return { success: true };
  });
}

/**
 * Toggles a staff member's active status (activate/deactivate).
 * Role required: owner
 */
export async function toggleStaffStatusAction(
  restaurantSlug: string,
  input: ToggleStaffStatusInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const parsed = ToggleStaffStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { membershipId, isActive } = parsed.data;

    const { data: targetMem, error: findErr } = await supabase
      .from("memberships")
      .select("id, role, restaurant_id")
      .eq("id", membershipId)
      .eq("restaurant_id", restaurant.id)
      .single();

    if (findErr || !targetMem) {
      return { success: false, error: "Staff member not found." };
    }

    // Safety: prevent deactivating the last active owner
    if (targetMem.role === "owner" && !isActive) {
      const { data: activeOwners } = await supabase
        .from("memberships")
        .select("id")
        .eq("restaurant_id", restaurant.id)
        .eq("role", "owner")
        .eq("is_active", true);

      if (!activeOwners || activeOwners.length <= 1) {
        return { success: false, error: "Cannot deactivate the only active owner of this restaurant." };
      }
    }

    const { error: updateError } = await supabase
      .from("memberships")
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq("id", membershipId);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    await supabase.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: isActive ? "staff.reactivated" : "staff.deactivated",
      entity: "memberships",
      entity_id: membershipId,
      meta: { isActive },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/staff`);
    return { success: true };
  });
}

/**
 * Removes a staff member from the restaurant.
 * Role required: owner
 */
export async function removeStaffAction(
  restaurantSlug: string,
  membershipId: string
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const { data: targetMem, error: findErr } = await supabase
      .from("memberships")
      .select("id, role, restaurant_id")
      .eq("id", membershipId)
      .eq("restaurant_id", restaurant.id)
      .single();

    if (findErr || !targetMem) {
      return { success: false, error: "Staff member not found." };
    }

    if (targetMem.role === "owner") {
      const { data: activeOwners } = await supabase
        .from("memberships")
        .select("id")
        .eq("restaurant_id", restaurant.id)
        .eq("role", "owner")
        .eq("is_active", true);

      if (!activeOwners || activeOwners.length <= 1) {
        return { success: false, error: "Cannot remove the only active owner of this restaurant." };
      }
    }

    const { error: deleteError } = await supabase
      .from("memberships")
      .delete()
      .eq("id", membershipId);

    if (deleteError) {
      return { success: false, error: deleteError.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "staff.removed",
      entity: "memberships",
      entityId: membershipId,
      meta: { role: targetMem.role },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/staff`);
    return { success: true };
  });
}
