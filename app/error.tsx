"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("DineFlow Application Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-[#E7DFD3] shadow-sm text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full">
            Unexpected Error
          </span>
          <h1 className="font-display text-2xl font-black text-[#1F1A17]">
            Something went wrong
          </h1>
          <p className="text-xs text-[#6F655C] leading-relaxed">
            We encountered an unexpected issue while loading this page. Our technical team has been notified.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
          <Button
            onClick={() => reset()}
            className="flex-1 text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] shadow-xs flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </Button>

          <Link href="/" className="flex-1">
            <Button
              variant="outline"
              className="w-full text-xs font-bold border-[#E7DFD3] hover:bg-[#FAF7F2] flex items-center justify-center gap-1.5"
            >
              <Home className="w-4 h-4" />
              <span>Back Home</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
