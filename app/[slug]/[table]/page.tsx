import Link from "next/link";
import { UtensilsCrossed, Search, ShoppingBag, BellRing, ChevronRight } from "lucide-react";
import { FoodMark } from "@/components/ui/food-mark";
import { Badge } from "@/components/ui/badge";

export default async function CustomerTableOrderPage({
  params,
}: {
  params: Promise<{ slug: string; table: string }>;
}) {
  const { slug, table } = await params;
  const tableLabel = table.replace(/-/g, " ").toUpperCase();

  // Baseline demo items for visual fidelity in Phase 1
  const categories = ["Hot Brews", "Cold Brews", "Sandwiches", "Bakery"];
  const featuredItems = [
    {
      id: "item-1",
      name: "Signature Cafe Mocha",
      price: "₹210",
      isVeg: true,
      desc: "Dark Belgian chocolate melted into espresso and silky steamed milk.",
      bestseller: true,
    },
    {
      id: "item-2",
      name: "Mumbai Masala Grilled Toastie",
      price: "₹195",
      isVeg: true,
      desc: "Spiced potato mash, beetroot, cucumber, mint chutney and Amul cheese.",
      bestseller: true,
    },
    {
      id: "item-3",
      name: "Roast Chicken & Cheddar Melt",
      price: "₹285",
      isVeg: false,
      desc: "Herbed pulled roast chicken, aged English cheddar on artisan sourdough.",
      bestseller: false,
    },
    {
      id: "item-4",
      name: "Vietnamese Condensed Milk Cold Brew",
      price: "₹220",
      isVeg: true,
      desc: "Bold dark roast cold brew shaken over ice with sweetened condensed milk.",
      bestseller: true,
    },
  ];

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col items-center">
      {/* Mobile-first centered frame (max 480px on desktop) */}
      <div className="w-full max-w-[480px] bg-surface min-h-screen flex flex-col shadow-xs border-x border-line relative pb-24">
        {/* Restaurant Header */}
        <header className="p-4 border-b border-line bg-surface sticky top-0 z-20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[8px] bg-primary flex items-center justify-center text-white shrink-0 shadow-xs">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-base font-bold text-ink leading-tight capitalize">
                  {slug.replace(/-/g, " ")}
                </h1>
                <p className="text-xs font-semibold text-primary">{tableLabel}</p>
              </div>
            </div>

            <button
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-line text-xs font-medium text-ink hover:bg-bg transition-colors"
            >
              <BellRing className="w-3.5 h-3.5 text-muted" />
              Call Waiter
            </button>
          </div>

          {/* Search & Veg Filter */}
          <div className="mt-3 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search coffee, toasties..."
                className="w-full h-9 pl-9 pr-3 rounded-[6px] bg-bg border border-line text-xs placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <button
              type="button"
              className="h-9 px-3 rounded-[6px] border border-line bg-bg text-xs font-medium text-ink flex items-center gap-1.5 shrink-0"
            >
              <span className="w-2 h-2 rounded-full bg-success" />
              Veg Only
            </button>
          </div>

          {/* Sticky Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pt-3 pb-1 no-scrollbar text-xs">
            {categories.map((cat, idx) => (
              <button
                key={cat}
                type="button"
                className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-colors ${
                  idx === 0
                    ? "bg-primary text-white"
                    : "bg-bg text-ink border border-line hover:border-primary/40"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        {/* Menu Item List */}
        <main className="p-4 space-y-4 flex-1">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-ink">Bestsellers</h2>
            <span className="text-xs text-muted">4 items</span>
          </div>

          <div className="space-y-3">
            {featuredItems.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-[10px] border border-line bg-surface hover:border-[#D5CABE] transition-all flex items-start justify-between gap-3"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-1.5">
                    <FoodMark isVeg={item.isVeg} size="sm" />
                    {item.bestseller && (
                      <Badge variant="warning" className="text-[9px] py-0 px-1 font-bold">
                        Bestseller
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-ink leading-tight">{item.name}</h3>
                  <p className="text-xs font-bold tabular-nums text-ink">{item.price}</p>
                  <p className="text-[11px] text-muted line-clamp-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <button
                  type="button"
                  className="self-center px-4 py-1.5 rounded-[6px] border border-primary text-primary font-bold text-xs hover:bg-primary hover:text-white transition-colors shrink-0"
                >
                  ADD +
                </button>
              </div>
            ))}
          </div>
        </main>

        {/* Sticky Cart Bar */}
        <div className="fixed bottom-0 max-w-[480px] w-full p-3 bg-surface/95 backdrop-blur-xs border-t border-line z-30">
          <button
            type="button"
            className="w-full h-12 rounded-[8px] bg-primary text-white px-4 flex items-center justify-between font-medium shadow-xs hover:bg-primary-hover transition-colors"
          >
            <div className="flex items-center gap-2 text-sm">
              <ShoppingBag className="w-4 h-4" />
              <span>2 items · ₹405</span>
            </div>
            <span className="text-xs font-semibold flex items-center gap-1">
              View Order
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
