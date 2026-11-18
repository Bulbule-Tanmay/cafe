import Link from "next/link";
import { UtensilsCrossed, MapPin, Phone, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FoodMark } from "@/components/ui/food-mark";

export default async function PublicRestaurantMenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurantName = slug.replace(/-/g, " ");

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col items-center">
      <div className="w-full max-w-2xl bg-surface min-h-screen border-x border-line p-6 md:p-8 space-y-8">
        {/* Header */}
        <header className="space-y-4 pb-6 border-b border-line">
          <div className="w-14 h-14 rounded-[12px] bg-primary flex items-center justify-center text-white shadow-xs">
            <UtensilsCrossed className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink capitalize">
              {restaurantName}
            </h1>
            <p className="text-sm text-muted mt-1">Artisanal Coffee & Fresh Bakes</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted pt-2">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              12, 100ft Road, Indiranagar, Bengaluru
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-primary" />
              8:00 AM – 11:00 PM
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-primary" />
              +91 98765 43210
            </span>
          </div>
        </header>

        {/* Informational Callout */}
        <div className="p-4 rounded-[8px] bg-[#FAF7F2] border border-line flex items-center justify-between">
          <div className="text-xs">
            <p className="font-semibold text-ink">Dine-in at our café?</p>
            <p className="text-muted">Scan the QR code on your table to order directly from your seat.</p>
          </div>
          <Link href={`/${slug}/table-1`}>
            <Button size="sm" variant="outline" className="text-xs shrink-0">
              Try Demo Table
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>

        {/* Public Menu Sections */}
        <div className="space-y-6">
          <div className="border-b border-line pb-2">
            <h2 className="font-display text-xl font-bold text-ink">Coffee & Beverages</h2>
          </div>
          <div className="divide-y divide-line">
            <div className="py-3 flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FoodMark isVeg={true} size="sm" />
                  <span className="font-medium text-sm text-ink">Signature Cafe Mocha</span>
                </div>
                <p className="text-xs text-muted">Dark Belgian chocolate with double ristretto and velvety steamed milk.</p>
              </div>
              <span className="text-sm font-bold tabular-nums text-ink">₹210</span>
            </div>
            <div className="py-3 flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FoodMark isVeg={true} size="sm" />
                  <span className="font-medium text-sm text-ink">Vietnamese Iced Coffee</span>
                </div>
                <p className="text-xs text-muted">Slow-dripped dark roast coffee layered over sweetened condensed milk.</p>
              </div>
              <span className="text-sm font-bold tabular-nums text-ink">₹220</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
