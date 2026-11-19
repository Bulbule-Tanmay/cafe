import { createAdminClient } from "@/lib/supabase/admin";

export interface LogAuditParams {
  restaurantId?: string | null;
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: Record<string, unknown>;
}

/**
 * Persists an immutable audit log record for sensitive operations
 * (e.g., subscription changes, order cancellations, bill settlements, user impersonations).
 */
export async function logAuditEvent(params: LogAuditParams): Promise<void> {
  try {
    const supabase = createAdminClient();
    await supabase.from("audit_log").insert({
      restaurant_id: params.restaurantId || null,
      user_id: params.userId || null,
      action: params.action,
      entity: params.entity,
      entity_id: params.entityId || null,
      meta: params.meta || {},
    });
  } catch (err) {
    // Audit log failures should not block user workflows, but must be logged to stderr
    console.error("Audit log recording failed:", err);
  }
}
