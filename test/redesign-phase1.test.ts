import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Phase 1 Redesign Test Failure: ${msg}`);
  }
}

const root = path.resolve(__dirname, "..");
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf-8");

console.log("=== Testing Cryemic Redesign Phase 1 (Tokens & Landing Page) ===");

// 1. Design tokens in app/globals.css
const globals = read("app/globals.css");
assert(globals.includes("--brand: #45c800"), "globals.css must define --brand: #45c800");
assert(globals.includes("--brand-text: #2b9a00"), "globals.css must define --brand-text: #2b9a00");
assert(globals.includes("--brand-deep: #167a00"), "globals.css must define --brand-deep: #167a00");
assert(globals.includes("--ink: #0f1a0c"), "globals.css must define --ink: #0f1a0c");
assert(globals.includes("--wash: #eef7e7"), "globals.css must define --wash: #eef7e7");
assert(globals.includes("conic-gradient"), "globals.css must include serrated receipt tear-off edge CSS");
assert(globals.includes("font-stretch: 88%"), "globals.css must include condensed display font-stretch: 88%");
assert(globals.includes("#2F7A4F") && globals.includes("#B3261E"), "globals.css must preserve FSSAI veg/non-veg badge colors");

// 2. Font axes & themeColor in app/layout.tsx
const layout = read("app/layout.tsx");
assert(layout.includes('axes: ["opsz", "wdth"]') || layout.includes("axes: ['opsz', 'wdth']"), "layout.tsx must load Bricolage Grotesque variable wdth & opsz axes");
assert(layout.includes('themeColor: "#45c800"'), "layout.tsx themeColor must use Cryemic lime brand #45c800");

// 3. Shared Cryemic logo component (Cryemic C-bean mark, no MobPie assets)
const logoPath = path.join(root, "components/ui/cryemic-logo.tsx");
assert(fs.existsSync(logoPath), "components/ui/cryemic-logo.tsx must exist");

// 4. Landing page structure & preserved routes/schemas
const page = read("app/page.tsx");
assert(page.includes("buildOrganizationSchema"), "app/page.tsx must preserve Organization schema");
assert(page.includes("buildFaqPageSchema"), "app/page.tsx must preserve FAQ schema");
assert(page.includes("buildHowToSchema"), "app/page.tsx must preserve HowTo schema");
assert(page.includes("HeroMascot"), "app/page.tsx must include HeroMascot");
assert(page.includes("ProblemsSection"), "app/page.tsx must include ProblemsSection (01-04 staggered cards)");
assert(page.includes("ProcessRailSection"), "app/page.tsx must include ProcessRailSection (01-04 timeline)");
assert(page.includes("AboutProofSection"), "app/page.tsx must include AboutProofSection (3-col proof stage)");
assert(page.includes("PricingSection"), "app/page.tsx must include PricingSection (thermal receipt)");
assert(page.includes("CtaFooter"), "app/page.tsx must include CtaFooter");

// 4b. Mascot media assets present and wired
const heroMascot = read("features/marketing/components/landing/hero-mascot.tsx");
assert(heroMascot.includes("/mascot/poster.webp") && heroMascot.includes("/mascot/intro.webm"), "HeroMascot must wire poster + intro video");
const problemsSrc = read("features/marketing/components/landing/problems-section.tsx");
assert(problemsSrc.includes("/mascot/stressed.mp4"), "ProblemsSection must wire stressed mascot video");
const footerSrc = read("features/marketing/components/landing/cta-footer.tsx");
assert(footerSrc.includes("/mascot/chill.mp4"), "CtaFooter must wire chill coffee mascot video");
assert(fs.existsSync(path.join(root, "public/mascot/poster.webp")), "public/mascot/poster.webp must exist");
assert(fs.existsSync(path.join(root, "public/mascot/stressed.mp4")), "public/mascot/stressed.mp4 must exist");
assert(fs.existsSync(path.join(root, "public/mascot/chill.mp4")), "public/mascot/chill.mp4 must exist");

// 5. Thermal receipt interactive pricing
const pricing = read("features/marketing/components/landing/pricing-section.tsx");
assert(pricing.includes("mp-receipt-edge"), "PricingSection must render serrated thermal receipt edge");
assert(pricing.includes("mp-barcode"), "PricingSection must render CSS barcode footer");
assert(pricing.includes("₹499"), "PricingSection must preserve flat ₹499/mo pricing");
assert(pricing.includes("/signup"), "PricingSection must link to /signup");

// 6. Footer preserves key links + Ask AI tiles
const footer = read("features/marketing/components/landing/cta-footer.tsx");
assert(footer.includes("/llms.txt"), "Footer must link to /llms.txt");
assert(footer.includes("Ask AI"), "Footer must include Ask AI tiles");
assert(footer.includes("/privacy") && footer.includes("/terms"), "Footer must preserve legal links");

// 7. Lightbox viewer in screenshots gallery
const gallery = read("features/marketing/components/landing/screenshots-gallery.tsx");
assert(gallery.includes("#0d140b"), "ScreenshotsGallery lightbox must use #0d140b dark viewer canvas");
assert(gallery.includes("ZoomIn") && gallery.includes("ChevronLeft"), "ScreenshotsGallery must support zoom and prev/next navigation");

// 8. Zero MobPie asset/brand leaks in landing components
const landingDir = path.join(root, "features/marketing/components/landing");
const landingFiles = fs.readdirSync(landingDir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
for (const file of landingFiles) {
  const content = fs.readFileSync(path.join(landingDir, file), "utf-8");
  assert(!/mobpie/i.test(content), `No 'mobpie' reference allowed in ${file}`);
  assert(!/martca|shiny\s*biller|grover\s*law/i.test(content), `No MobPie case study names allowed in ${file}`);
}

// 9. Updated UI primitives use pill/lime language
const button = read("components/ui/button.tsx");
assert(button.includes("rounded-full") || button.includes("bg-primary"), "Button primitive must use brand tokens and MobPie styling");

console.log("✓ All Phase 1 Redesign tests passed!");
