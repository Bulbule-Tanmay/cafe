import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Phase 4 Redesign Test Failure: ${msg}`);
  }
}

const root = path.resolve(__dirname, "..");
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf-8");

console.log("=== Testing Cryemic Redesign Phase 4 (Super Admin Dashboard) ===");

// 1. AdminShell uses CryemicLogo + crisp hairline chrome + CommandPalette
const shell = read("features/admin/components/admin-shell.tsx");
assert(shell.includes("CryemicLogo"), "AdminShell must use CryemicLogo");
assert(shell.includes("CommandPalette"), "AdminShell must preserve CommandPalette");
assert(shell.includes("logoutAction"), "AdminShell must preserve logoutAction");
assert(shell.includes("border-rule"), "AdminShell must use hairline border-rule token");

// 2. AdminNav uses pill active styles with wash/brand tokens
const nav = read("features/admin/components/admin-nav.tsx");
assert(nav.includes("bg-wash") && nav.includes("text-brand-deep"), "AdminNav must use wash & brand-deep active styling");

// 3. Zero legacy warm-coffee hex colors across features/admin/components and app/admin
const LEGACY_HEX = /#(B8402A|9E3522|D4573A|A03520|852514|FAF7F2|F2ECE1|F5F0E8|F4EDE2|F4EFEA|E9E1D3|E7DFD3|D5CABE|EFE7DC|FDF0ED|F5C7BD|1F1A17|2B211B|181210|181513|0E0C0B|6F655C|554D47|8C827A)\b/i;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

for (const dir of ["features/admin/components", "app/admin"]) {
  for (const file of walk(path.join(root, dir))) {
    const src = fs.readFileSync(file, "utf-8");
    const m = src.match(LEGACY_HEX);
    assert(!m, `${path.relative(root, file)} still contains legacy hex ${m?.[0]}`);
  }
}

console.log("✓ All Phase 4 Redesign tests passed!");
