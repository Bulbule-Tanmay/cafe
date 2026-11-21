import { MessageSquarePlus, Coffee } from "lucide-react";
import Link from "next/link";
import { APP_CONFIG } from "@/lib/config";

export function TestimonialSlot() {
  return (
    <div className="w-full bg-[#FAF7F2] border border-dashed border-[#D5CABE] rounded-[16px] p-8 text-center space-y-4">
      <div className="w-12 h-12 rounded-full bg-white border border-line flex items-center justify-center text-primary mx-auto shadow-2xs">
        <Coffee className="w-6 h-6" />
      </div>
      <div className="max-w-lg mx-auto space-y-1.5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
          <MessageSquarePlus className="w-3.5 h-3.5" />
          Founding Cafés Program
        </div>
        <h4 className="font-display text-lg font-bold text-ink">
          Real Stories From Real Countertops (Reserved Slot)
        </h4>
        <p className="text-xs text-muted leading-relaxed">
          We refuse to invent fake testimonials or fabricate logos. We are rolling out Cryemic with our first cohort of independent Indian cafés this season. Your café’s story and metrics can be featured right here.
        </p>
      </div>
      <div className="pt-1">
        <Link
          href={`mailto:${APP_CONFIG.supportEmail}?subject=Founding%20Caf%C3%A9%20Inquiry`}
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
        >
          Join as a Founding Café Partner →
        </Link>
      </div>
    </div>
  );
}
