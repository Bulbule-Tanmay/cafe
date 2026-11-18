import Link from "next/link";
import {
  UtensilsCrossed,
  Smartphone,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col">
      {/* Navigation Header */}
      <header className="border-b border-line bg-surface/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[8px] bg-primary flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-ink">
              DineFlow
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted">
            <Link href="#features" className="hover:text-ink transition-colors">
              How it Works
            </Link>
            <Link href="#pricing" className="hover:text-ink transition-colors">
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs font-semibold">
                Staff Login
              </Button>
            </Link>
            <Link href="/cafe-mocha/dashboard">
              <Button size="sm" className="text-xs font-semibold">
                View Live Demo
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20">
        <div className="max-w-3xl space-y-6">
          <Badge variant="primary" className="text-xs font-semibold">
            Made for Indian Cafés & Quick-Bite Restaurants
          </Badge>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink leading-[1.12]">
            Table QR ordering & billing POS. Zero hardware required.
          </h1>

          <p className="text-base sm:text-lg text-muted max-w-2xl leading-relaxed">
            DineFlow lets your diners scan, browse, and place orders directly from their phones.
            Your staff gets a single, fast dashboard for live kitchen tickets, GST bills, and UPI payments.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link href="/cafe-mocha/table-1">
              <Button size="lg" className="font-semibold text-sm">
                <Smartphone className="w-4 h-4 mr-2" />
                Test Customer QR Menu
              </Button>
            </Link>
            <Link href="/cafe-mocha/dashboard">
              <Button variant="outline" size="lg" className="font-semibold text-sm">
                Explore POS Dashboard
              </Button>
            </Link>
          </div>

          <div className="pt-6 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-success" />
              No app download for guests
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-success" />
              Direct UPI & cash (0% commission)
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-success" />
              CGST & SGST compliant
            </span>
          </div>
        </div>
      </section>

      {/* 3 Step Workflow */}
      <section id="features" className="border-t border-line bg-surface py-20">
        <div className="max-w-6xl mx-auto px-6 space-y-12">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
              Simple 3-step operations
            </h2>
            <p className="text-sm text-muted mt-1">
              DineFlow runs entirely in the browser on phones, tablets, and computers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 space-y-4">
              <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary font-bold font-mono">
                01
              </div>
              <h3 className="font-display text-lg font-bold text-ink">Print Table QRs</h3>
              <p className="text-xs text-muted leading-relaxed">
                Generate crisp QR codes for every table in one click. Download an A4 sheet ready to print and place on café tables.
              </p>
            </Card>

            <Card className="p-6 space-y-4">
              <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary font-bold font-mono">
                02
              </div>
              <h3 className="font-display text-lg font-bold text-ink">Diners Order on Mobile</h3>
              <p className="text-xs text-muted leading-relaxed">
                Customers scan the code and open your fast digital menu. They filter veg/non-veg, pick modifiers, and send orders to the counter.
              </p>
            </Card>

            <Card className="p-6 space-y-4">
              <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary font-bold font-mono">
                03
              </div>
              <h3 className="font-display text-lg font-bold text-ink">Accept, Cook & Bill</h3>
              <p className="text-xs text-muted leading-relaxed">
                The cashier hears a chime, taps Accept, and cooks. When done, generate an accurate GST bill with your own dynamic UPI QR.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Transparent Pricing Section */}
      <section id="pricing" className="border-t border-line py-20">
        <div className="max-w-6xl mx-auto px-6 space-y-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
              One clear, flat subscription
            </h2>
            <p className="text-sm text-muted mt-1">
              No hidden cut on food bills. No transaction commissions. You keep 100% of diner payments.
            </p>
          </div>

          <div className="max-w-md">
            <Card className="border-2 border-primary/40 p-6 space-y-6">
              <div className="space-y-2">
                <Badge variant="primary" className="text-xs font-bold">
                  All-Inclusive Plan
                </Badge>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold tabular-nums text-ink">
                    ₹999
                  </span>
                  <span className="text-xs text-muted font-medium">/ month per restaurant</span>
                </div>
                <p className="text-xs text-muted">
                  Includes full POS, unlimited QR table ordering, GST billing, and live kitchen tracking.
                </p>
              </div>

              <div className="space-y-2.5 text-xs text-ink border-t border-line pt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>Unlimited tables and digital QR menus</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>Realtime kitchen order display (KDS) board</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>Indian GST compliant bills (CGST & SGST 50/50 split)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>Dynamic UPI QR generation on bills</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>14-day free trial on signup</span>
                </div>
              </div>

              <Link href="/login" className="block">
                <Button className="w-full">
                  Start 14-Day Free Trial
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-surface py-10 mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex items-center gap-2 font-display font-bold text-ink">
            <div className="w-6 h-6 rounded-[6px] bg-primary flex items-center justify-center text-white">
              <UtensilsCrossed className="w-3.5 h-3.5" />
            </div>
            DineFlow
          </div>
          <p>© 2026 DineFlow Technologies. Built for Indian food & beverage businesses.</p>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-primary hover:underline font-medium">
              Admin Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
