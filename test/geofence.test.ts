import * as fs from "fs";
import * as path from "path";
import { haversineMeters, evaluateLocation, resolveDineInGeofenceOutcome } from "../lib/geo";
import { GeofenceSettingsSchema } from "../features/settings/validations";
import { PlaceOrderSchema, UpdateOrderStatusSchema } from "../features/orders/validations";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Geofence Test Failure: ${msg}`);
  }
}

function assertThrows(fn: () => unknown, msg: string) {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  assert(threw, msg);
}

async function runGeofenceTests() {
  console.log("=== Testing Phase 1: diner_otps RLS, Geofence & Staff Confirmation ===");

  // 1. Verify 00020_fix_diner_otps_rls.sql
  console.log("1. Verifying 00020_fix_diner_otps_rls.sql...");
  {
    const sqlPath = path.resolve(__dirname, "../supabase/migrations/00020_fix_diner_otps_rls.sql");
    assert(fs.existsSync(sqlPath), "00020_fix_diner_otps_rls.sql must exist");
    const sql = fs.readFileSync(sqlPath, "utf-8");
    assert(sql.includes('drop policy if exists "Service role and secure RPCs manage diner otps"'), "Must drop open legacy policy");
    assert(sql.includes("revoke all on table public.diner_otps from anon, authenticated"), "Must revoke direct access from anon/authenticated");
    assert(sql.includes("to service_role"), "Must restrict policy to service_role");
  }
  console.log("  ✓ diner_otps RLS locked to service_role");

  // 2. Verify 00021_geofence_and_staff_confirm.sql
  console.log("2. Verifying 00021_geofence_and_staff_confirm.sql...");
  {
    const sqlPath = path.resolve(__dirname, "../supabase/migrations/00021_geofence_and_staff_confirm.sql");
    assert(fs.existsSync(sqlPath), "00021_geofence_and_staff_confirm.sql must exist");
    const sql = fs.readFileSync(sqlPath, "utf-8");
    assert(sql.includes("geofence_radius_m"), "Must add geofence_radius_m");
    assert(sql.includes("geofence_enabled"), "Must add geofence_enabled");
    assert(sql.includes("qr_ordering_paused"), "Must add qr_ordering_paused");
    assert(sql.includes("location_status"), "Must add location_status to orders");
    assert(sql.includes("location_distance_m"), "Must add location_distance_m to orders");
    assert(sql.includes("rejection_reason"), "Must ensure rejection_reason column exists");
    assert(sql.includes("awaiting_confirmation"), "Must allow awaiting_confirmation order status");
    assert(sql.includes("pending_payment"), "Must allow pending_payment order status");
    assert(sql.includes("public_restaurants"), "Must refresh public_restaurants view");
    assert(!sql.includes("diner_lat") && !sql.includes("diner_lng"), "Must NOT store raw diner coordinates in DB");
  }
  console.log("  ✓ 00021_geofence_and_staff_confirm.sql structure verified");

  // 3. haversineMeters
  console.log("3. Testing haversineMeters...");
  const cafe = { lat: 18.5204, lng: 73.8567 }; // Pune center
  assert(haversineMeters(cafe, cafe) === 0, "Identical coordinates must have 0 m distance");

  // ~111 m per 0.001 deg latitude
  const nearby = { lat: 18.5208, lng: 73.8567 };
  const nearbyDist = haversineMeters(cafe, nearby);
  assert(nearbyDist > 40 && nearbyDist < 50, `Expected ~44m, got ${nearbyDist}`);

  // ~1.11 km away
  const far = { lat: 18.5304, lng: 73.8567 };
  const farDist = haversineMeters(cafe, far);
  assert(farDist > 1050 && farDist < 1180, `Expected ~1112m, got ${farDist}`);

  assertThrows(() => haversineMeters({ lat: 95, lng: 73.85 }, cafe), "Latitude > 90 must throw");
  assertThrows(() => haversineMeters({ lat: 18.5, lng: -181 }, cafe), "Longitude < -180 must throw");
  assertThrows(() => haversineMeters({ lat: NaN, lng: 73.85 }, cafe), "NaN latitude must throw");
  assertThrows(() => haversineMeters({ lat: Infinity, lng: 73.85 }, cafe), "Infinite latitude must throw");
  console.log("  ✓ haversineMeters accurate and rejects invalid coordinates");

  // 4. evaluateLocation
  console.log("4. Testing evaluateLocation...");
  const restLoc = { lat: 18.5204, lng: 73.8567, geofence_radius_m: 120 };

  // Inside (verified)
  const inside = evaluateLocation({
    restaurant: restLoc,
    reported: { lat: 18.5208, lng: 73.8567, accuracy_m: 20 },
  });
  assert(inside.status === "verified", `Expected verified inside, got ${inside.status}`);
  assert(inside.distanceMeters !== null && inside.distanceMeters < 60, "Expected distance ~44m");

  // Accuracy margin pulls distance within radius (dist ~167m, acc 60m -> effective 107m <= 120m)
  const marginInside = evaluateLocation({
    restaurant: restLoc,
    reported: { lat: 18.5219, lng: 73.8567, accuracy_m: 60 },
  });
  assert(marginInside.status === "verified", `Expected verified with accuracy margin, got ${marginInside.status}`);

  // Missing accuracy, inside radius
  const noAccInside = evaluateLocation({
    restaurant: restLoc,
    reported: { lat: 18.5208, lng: 73.8567 },
  });
  assert(noAccInside.status === "verified", `Expected verified with missing accuracy inside, got ${noAccInside.status}`);

  // Borderline (dist ~167m, acc 10m -> effective 157m; 120 < 157 <= 180)
  const borderline = evaluateLocation({
    restaurant: restLoc,
    reported: { lat: 18.5219, lng: 73.8567, accuracy_m: 10 },
  });
  assert(borderline.status === "uncertain", `Expected uncertain borderline, got ${borderline.status}`);

  // Missing accuracy, borderline (dist ~167m; 120 < 167 <= 180)
  const noAccBorderline = evaluateLocation({
    restaurant: restLoc,
    reported: { lat: 18.5219, lng: 73.8567 },
  });
  assert(noAccBorderline.status === "uncertain", `Expected uncertain borderline without accuracy, got ${noAccBorderline.status}`);

  // Outside (dist ~1112m, acc 20m -> effective 1092m > 180m)
  const outside = evaluateLocation({
    restaurant: restLoc,
    reported: { lat: 18.5304, lng: 73.8567, accuracy_m: 20 },
  });
  assert(outside.status === "outside", `Expected outside, got ${outside.status}`);

  // Poor accuracy (> 150 m) even if close
  const poorAcc = evaluateLocation({
    restaurant: restLoc,
    reported: { lat: 18.5204, lng: 73.8567, accuracy_m: 200 },
  });
  assert(poorAcc.status === "uncertain", `Expected uncertain when accuracy > 150m, got ${poorAcc.status}`);

  // Location denied / unavailable (null)
  const denied = evaluateLocation({ restaurant: restLoc, reported: null });
  assert(denied.status === "uncertain", `Expected uncertain when denied, got ${denied.status}`);
  assert(denied.distanceMeters === null, "Expected null distanceMeters when denied");

  // Impossible reported values throw
  assertThrows(
    () => evaluateLocation({ restaurant: restLoc, reported: { lat: 91, lng: 73.8567, accuracy_m: 10 } }),
    "Out-of-range lat must throw"
  );
  assertThrows(
    () => evaluateLocation({ restaurant: restLoc, reported: { lat: 18.52, lng: 185, accuracy_m: 10 } }),
    "Out-of-range lng must throw"
  );
  assertThrows(
    () => evaluateLocation({ restaurant: restLoc, reported: { lat: 18.52, lng: 73.85, accuracy_m: -5 } }),
    "Negative accuracy must throw"
  );
  assertThrows(
    () => evaluateLocation({ restaurant: restLoc, reported: { lat: NaN, lng: 73.85, accuracy_m: 10 } }),
    "NaN lat must throw"
  );
  console.log("  ✓ evaluateLocation handles inside, outside, borderline, accuracy, denied & bad inputs");

  // 5. resolveDineInGeofenceOutcome
  console.log("5. Testing resolveDineInGeofenceOutcome...");
  const pausedOutcome = resolveDineInGeofenceOutcome({
    qr_ordering_paused: true,
    geofence_enabled: true,
    geofence_radius_m: 120,
    lat: 18.5204,
    lng: 73.8567,
    reported: { lat: 18.5204, lng: 73.8567, accuracy_m: 10 },
  });
  assert(pausedOutcome.action === "reject", "Paused QR must reject");

  const disabledOutcome = resolveDineInGeofenceOutcome({
    qr_ordering_paused: false,
    geofence_enabled: false,
    geofence_radius_m: 120,
    lat: 18.5204,
    lng: 73.8567,
    reported: null,
  });
  assert(disabledOutcome.action === "allow" && disabledOutcome.locationStatus === "not_checked", "Disabled geofence must allow unchanged");

  const verifiedOutcome = resolveDineInGeofenceOutcome({
    qr_ordering_paused: false,
    geofence_enabled: true,
    geofence_radius_m: 120,
    lat: 18.5204,
    lng: 73.8567,
    reported: { lat: 18.5208, lng: 73.8567, accuracy_m: 15 },
  });
  assert(verifiedOutcome.action === "allow" && verifiedOutcome.locationStatus === "verified", "Verified must go to KDS");

  const outsideOutcome = resolveDineInGeofenceOutcome({
    qr_ordering_paused: false,
    geofence_enabled: true,
    geofence_radius_m: 120,
    lat: 18.5204,
    lng: 73.8567,
    reported: { lat: 18.55, lng: 73.8567, accuracy_m: 15 },
  });
  assert(outsideOutcome.action === "reject" && outsideOutcome.locationStatus === "outside", "Outside must reject");
  assert(
    outsideOutcome.action === "reject" && outsideOutcome.error.toLowerCase().includes("away from the café"),
    "Outside message must be friendly"
  );

  const uncertainOutcome = resolveDineInGeofenceOutcome({
    qr_ordering_paused: false,
    geofence_enabled: true,
    geofence_radius_m: 120,
    lat: 18.5204,
    lng: 73.8567,
    reported: null,
  });
  assert(uncertainOutcome.action === "hold" && uncertainOutcome.locationStatus === "uncertain", "Uncertain must hold as awaiting_confirmation");
  console.log("  ✓ resolveDineInGeofenceOutcome covers paused, disabled, verified, outside & uncertain");

  // 6. Schemas
  console.log("6. Testing GeofenceSettingsSchema & Order Schemas...");
  assert(
    GeofenceSettingsSchema.safeParse({
      lat: 18.5204,
      lng: 73.8567,
      geofence_radius_m: 120,
      geofence_enabled: true,
      qr_ordering_paused: false,
    }).success,
    "Valid geofence settings pass"
  );
  assert(
    !GeofenceSettingsSchema.safeParse({
      lat: null,
      lng: null,
      geofence_radius_m: 120,
      geofence_enabled: true,
      qr_ordering_paused: false,
    }).success,
    "Cannot enable geofence without coordinates"
  );
  assert(
    !GeofenceSettingsSchema.safeParse({
      lat: 18.52,
      lng: 73.85,
      geofence_radius_m: 20,
      geofence_enabled: false,
      qr_ordering_paused: false,
    }).success,
    "Radius < 30 must fail"
  );
  assert(
    !GeofenceSettingsSchema.safeParse({
      lat: 18.52,
      lng: 73.85,
      geofence_radius_m: 600,
      geofence_enabled: false,
      qr_ordering_paused: false,
    }).success,
    "Radius > 500 must fail"
  );

  const tableId = "00000000-0000-0000-0000-000000000010";
  const itemId = "00000000-0000-0000-0000-000000000011";
  assert(
    PlaceOrderSchema.safeParse({
      table_id: tableId,
      order_type: "dine_in",
      items: [{ menu_item_id: itemId, qty: 1 }],
      lat: 18.5204,
      lng: 73.8567,
      accuracy_m: 25,
    }).success,
    "PlaceOrderSchema accepts valid coordinates"
  );
  assert(
    !PlaceOrderSchema.safeParse({
      table_id: tableId,
      order_type: "dine_in",
      items: [{ menu_item_id: itemId, qty: 1 }],
      lat: 120,
      lng: 73.8567,
      accuracy_m: 25,
    }).success,
    "PlaceOrderSchema rejects invalid latitude"
  );
  assert(
    !PlaceOrderSchema.safeParse({
      table_id: tableId,
      order_type: "dine_in",
      items: [{ menu_item_id: itemId, qty: 1 }],
      lat: 18.5204,
      lng: 73.8567,
      accuracy_m: -1,
    }).success,
    "PlaceOrderSchema rejects negative accuracy"
  );

  assert(
    UpdateOrderStatusSchema.safeParse({
      order_id: itemId,
      status: "awaiting_confirmation",
    }).success,
    "UpdateOrderStatusSchema supports awaiting_confirmation"
  );
  console.log("  ✓ GeofenceSettingsSchema & order schemas verified");

  // 7. Verify placeOrderAction server-side client check & KDS exclusion
  console.log("7. Verifying queries exclude awaiting_confirmation/pending_payment from KDS...");
  {
    const queriesSrc = fs.readFileSync(path.resolve(__dirname, "../features/orders/queries.ts"), "utf-8");
    const liveFnBlock = queriesSrc.slice(
      queriesSrc.indexOf("export async function getLiveOrders"),
      queriesSrc.indexOf("export async function getAwaitingConfirmationOrders")
    );
    assert(
      !liveFnBlock.includes("awaiting_confirmation") &&
        !liveFnBlock.includes("pending_payment") &&
        liveFnBlock.includes('.in("status", ["pending", "accepted", "preparing", "ready", "served"])'),
      "getLiveOrders must exclude awaiting_confirmation and pending_payment from KDS"
    );
    assert(
      queriesSrc.includes("getAwaitingConfirmationOrders"),
      "queries.ts must expose getAwaitingConfirmationOrders"
    );

    const actionsSrc = fs.readFileSync(path.resolve(__dirname, "../features/orders/actions.ts"), "utf-8");
    assert(
      actionsSrc.includes("createAdminClient()"),
      "placeOrderAction must use server-side admin client"
    );
    assert(
      actionsSrc.includes("resolveDineInGeofenceOutcome"),
      "placeOrderAction must enforce server-side geofence check"
    );

    const nextConfigSrc = fs.readFileSync(path.resolve(__dirname, "../next.config.ts"), "utf-8");
    assert(
      !nextConfigSrc.includes("geolocation=()"),
      "next.config.ts Permissions-Policy must not block same-origin geolocation"
    );
    assert(
      nextConfigSrc.includes("geolocation=(self)"),
      "next.config.ts Permissions-Policy must allow geolocation=(self)"
    );
  }
  console.log("  ✓ KDS exclusion and server-side enforcement verified");

  console.log("\n✅ All Phase 1 Geofence & Staff Confirmation tests passed!");
}

runGeofenceTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
