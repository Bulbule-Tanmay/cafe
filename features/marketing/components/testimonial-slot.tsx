import { MessageSquarePlus, Coffee, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { APP_CONFIG } from "@/lib/config";

export function TestimonialSlot() {
  return (
    <div className="relative w-full overflow-hidden rounded-[28px] border-2 border-dashed border-[#c2d4b8] bg-white/60 p-8 sm:p-10 text-center">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-white border border-line flex items-center justify-center text-primary shadow-sm rotate-3">
        <Coffee className="w-6 h-6" />
      </div>
      <div className="max-w-xl mx-auto mt-5 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-primary bg-primary/10 px-3 py-1 rounded-full">
          <MessageSquarePlus className="w-3.5 h-3.5" />
          Founding Cafés Program
        </span>
        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
          Real stories from real countertops — your café could be first
        </h3>
        <p className="text-sm text-muted leading-relaxed">
          We refuse to invent testimonials or fabricate logos. We are rolling out Cryemic with our first cohort of independent Indian cafés this season. Your café&apos;s story and metrics can be featured right here.
        </p>
      </div>
      <Link
        href={`mailto:${APP_CONFIG.supportEmail}?subject=Founding%20Caf%C3%A9%20Inquiry`}
        className="group mt-6 inline-flex items-center gap-1.5 h-11 px-6 rounded-full bg-ink text-white text-sm font-bold hover:bg-espresso transition-colors"
      >
        Join as a founding café partner
        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </div>
  );
}
