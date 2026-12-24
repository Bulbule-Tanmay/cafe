import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Guard enforcement failure: ${msg}`);
  }
}

console.log("=== Testing Server Action Guard Enforcement ===");

const PUBLIC_ACTION_ALLOWLIST = new Set([
  // Public customer QR ordering actions
  "placeOrderAction",
  "callWaiterAction",
  "getOrderByPublicTokenAction",
  "subscribePushAction",
  "resyncPushSubscriptionAction",
  "updateMarketingConsentAction",
  "getPushSubscriptionStatusAction",
  "getSubscribedCafesAction",
  "recordPushOptInEventAction",
  "unsubscribePushAction",
  "linkOrderCustomerPhoneAction",
  "validateAndApplyCouponAction",
  "getLiveCustomerOrderStatusAction",
  // Public authentication actions
  "loginAction",
  "logoutAction",
  "signupAction",
  "resetPasswordAction",
  "exitImpersonationAction",
  // Public discovery actions
  "searchNearbyCafesAction",
  "joinCityWaitlistAction",
  // Public takeaway & diner actions
  "cancelTakeawayOrderAction",
  "sendDinerOtpAction",
  "verifyDinerOtpAction",
  "getDinerOrdersAction",
  "getDinerWalletAction",
]);

const featuresDir = path.resolve(__dirname, "../features");

function findActionFiles(dir: string): string[] {
  let files: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(findActionFiles(fullPath));
    } else if (entry.isFile() && entry.name === "actions.ts") {
      files.push(fullPath);
    }
  }
  return files;
}

const actionFiles = findActionFiles(featuresDir);
assert(actionFiles.length > 0, "Discovered server action files in features directory");

let totalActionsVerified = 0;

for (const filePath of actionFiles) {
  const content = fs.readFileSync(filePath, "utf-8");
  if (!content.includes('"use server"') && !content.includes("'use server'")) {
    continue;
  }

  // Regex to match exported async functions
  const exportRegex = /export\s+async\s+function\s+([a-zA-Z0-9_]+)\s*\(/g;
  let match;

  while ((match = exportRegex.exec(content)) !== null) {
    const actionName = match[1];
    totalActionsVerified++;

    // Check if explicitly allow-listed as public
    if (PUBLIC_ACTION_ALLOWLIST.has(actionName)) {
      continue;
    }

    // Isolate function body (heuristic search for guard call)
    const functionStartIndex = match.index;
    const followingCode = content.slice(functionStartIndex, functionStartIndex + 1000);

    const hasRestaurantGuard = followingCode.includes("withRestaurantAuth");
    const hasSuperAdminGuard = followingCode.includes("withSuperAdminAuth");

    assert(
      hasRestaurantGuard || hasSuperAdminGuard,
      `Action '${actionName}' in ${path.relative(process.cwd(), filePath)} MUST be protected by withRestaurantAuth or withSuperAdminAuth`
    );
  }
}

console.log(`✓ Verified ${totalActionsVerified} server actions across ${actionFiles.length} files. All actions properly guarded!`);
