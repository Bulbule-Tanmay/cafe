import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Phase 5 Redesign Test Failure: ${msg}`);
  }
}

const root = path.resolve(__dirname, "..");

console.log("=== Testing Cryemic Redesign Phase 5 (Whole-Platform Consistency) ===");

const LEGACY_HEX = /#(B8402A|9E3522|D4573A|A03520|852514|D46B55|FAF7F2|F2ECE1|F5F0E8|F4EDE2|F4EFEA|EFEBE4|E9E1D3|E7DFD3|D5CABE|EFE7DC|FDF0ED|F5C7BD|1F1A17|2B211B|181210|181513|0E0C0B|1C1A17|6F655C|554D47|8C827A|8E857B)\b/i;
const EXCLUDE_FILES = new Set(["marketing-dashboard.tsx"]);

function walk(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if ((entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) && !EXCLUDE_FILES.has(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const targets = ["app", "features", "components"];
const offenders: string[] = [];
for (const t of targets) {
  for (const file of walk(path.join(root, t))) {
    const src = fs.readFileSync(file, "utf-8");
    const m = src.match(LEGACY_HEX);
    if (m) {
      offenders.push(`${path.relative(root, file)} (${m[0]})`);
    }
  }
}

assert(offenders.length === 0, `Legacy warm-coffee hexes remain in:\n  ${offenders.join("\n  ")}`);

// Verify manifest uses Cryemic lime theme
const manifest = fs.readFileSync(path.join(root, "app/manifest.ts"), "utf-8");
assert(manifest.includes("#45c800") || manifest.includes("#167a00"), "app/manifest.ts must use Cryemic green theme");

console.log("✓ All Phase 5 Redesign whole-platform checks passed!");
