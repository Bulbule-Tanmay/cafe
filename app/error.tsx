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
    console.error("Cryemic Application Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-[#d7e3d0] shadow-sm text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full">
            Unexpected Error
          </span>
          <h1 className="font-display text-2xl font-black text-[#0f1a0c]">
            Something went wrong
          </h1>
          <p className="text-xs text-[#3b4836] leading-relaxed">
            We encountered an unexpected issue while loading this page. Our technical team has been notified.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
          <Button
            onClick={() => reset()}
            className="flex-1 text-xs font-bold bg-[#167a00] hover:bg-[#0f5c00] shadow-xs flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </Button>

          <Link href="/" className="flex-1">
            <Button
              variant="outline"
              className="w-full text-xs font-bold border-[#d7e3d0] hover:bg-[#eef7e7] flex items-center justify-center gap-1.5"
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
