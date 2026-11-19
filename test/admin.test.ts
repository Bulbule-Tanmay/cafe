import {
  CreateRestaurantSchema,
  UpdateRestaurantSchema,
  RecordSubscriptionSchema,
  ToggleSuspendSchema,
} from "../features/admin/validations";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log("=== Testing DineFlow Phase 2 Admin Validations ===");

// 1. CreateRestaurantSchema validation
const validCreate = CreateRestaurantSchema.safeParse({
  name: "Araku Coffee",
  slug: "araku-coffee",
  owner_email: "founder@araku.in",
  city: "Hyderabad",
  trial_days: 14,
});
assert(validCreate.success === true, "Valid restaurant creation passes");

// Reserved slug check
const reservedSlugCreate = CreateRestaurantSchema.safeParse({
  name: "Admin Cafe",
  slug: "admin",
  owner_email: "test@cafe.in",
  trial_days: 14,
});
assert(reservedSlugCreate.success === false, "Reserved slug 'admin' rejected");

// Invalid email check
const invalidEmailCreate = CreateRestaurantSchema.safeParse({
  name: "Good Cafe",
  slug: "good-cafe",
  owner_email: "notanemail",
  trial_days: 14,
});
assert(invalidEmailCreate.success === false, "Invalid email rejected");

// 2. RecordSubscriptionSchema validation
const validSub = RecordSubscriptionSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  amount_inr: 999,
  paid_on: "2026-11-19",
  active_until: "2026-12-19",
  note: "UPI transaction 4029190123",
});
assert(validSub.success === true, "Valid manual subscription payment passes");

const invalidSubAmount = RecordSubscriptionSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  amount_inr: -500,
  paid_on: "2026-11-19",
  active_until: "2026-12-19",
});
assert(invalidSubAmount.success === false, "Negative amount rejected");

// 3. ToggleSuspendSchema validation
const validSuspend = ToggleSuspendSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  suspended: true,
  reason: "Non-payment after trial expired",
});
assert(validSuspend.success === true, "Valid suspension toggle passes");

console.log("✓ All Phase 2 Admin validation tests passed successfully!");
