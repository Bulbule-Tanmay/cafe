"use client";

import { ShieldAlert, ArrowLeft } from "lucide-react";
import { exitImpersonationAction } from "../actions";

interface ImpersonationBannerProps {
  restaurantName: string;
}

export function ImpersonationBanner({ restaurantName }: ImpersonationBannerProps) {
  return (
    <div className="bg-[#B8402A] text-white px-4 py-2 text-xs font-medium flex items-center justify-between sticky top-0 z-50 shadow-xs border-b border-[#9E3522]">
      <div className="flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 text-[#FDEBE8] shrink-0" />
        <span>
          <strong>Support Session:</strong> You are currently viewing <strong>{restaurantName}</strong> as Super Admin. All actions are audit-logged.
        </span>
      </div>

      <form action={() => exitImpersonationAction(true)}>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] bg-white text-[#B8402A] text-xs font-bold hover:bg-[#FAF7F2] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Exit Support View
        </button>
      </form>
    </div>
  );
}
