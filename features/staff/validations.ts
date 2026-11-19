import { z } from "zod";

// Disallow owners or super_admin from user-facing team invites
export const AssignableStaffRoleSchema = z.enum(["manager", "cashier", "waiter"]);

export const InviteStaffSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address").toLowerCase(),
  role: AssignableStaffRoleSchema,
});

export const UpdateStaffRoleSchema = z.object({
  membershipId: z.string().uuid("Invalid membership ID"),
  role: AssignableStaffRoleSchema,
});

export const ToggleStaffStatusSchema = z.object({
  membershipId: z.string().uuid("Invalid membership ID"),
  isActive: z.boolean(),
});

export type InviteStaffInput = z.infer<typeof InviteStaffSchema>;
export type UpdateStaffRoleInput = z.infer<typeof UpdateStaffRoleSchema>;
export type ToggleStaffStatusInput = z.infer<typeof ToggleStaffStatusSchema>;
