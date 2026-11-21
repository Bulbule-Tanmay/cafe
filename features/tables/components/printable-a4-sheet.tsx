"use client";

import { Printer, ArrowLeft, Scissors, Camera, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableWithQR } from "../types";
import { ORDER_STEPS } from "../utils/table-card-canvas";

interface PrintableA4SheetProps {
  restaurantName: string;
  restaurantSlug: string;
  tables: TableWithQR[];
  baseUrl: string;
}

export function PrintableA4Sheet({
  restaurantName,
  restaurantSlug,
  tables,
  baseUrl,
}: PrintableA4SheetProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F4EDE2] p-4 sm:p-8 print:p-0 print:bg-white text-ink font-sans">
      {/* Top Action Bar (Hidden in Print) */}
      <div className="max-w-[210mm] mx-auto mb-6 p-4 rounded-[12px] bg-surface border border-line shadow-sm flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <a href={`/${restaurantSlug}/dashboard/qr`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Back to Dashboard
            </Button>
          </a>
          <div>
            <h2 className="text-sm font-bold text-ink leading-tight flex items-center gap-1.5">
              <span>A4 Table Standee Sheet</span>
              <span className="text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full uppercase">
                Ready to Print
              </span>
            </h2>
            <p className="text-[11px] text-muted">
              Pre-formatted for standard A4 paper or cardstock. Print, cut along dashed borders, and place on tables.
            </p>
          </div>
        </div>

        <Button onClick={handlePrint} size="sm" className="bg-[#B8402A] hover:bg-[#9E3522] text-white font-bold">
          <Printer className="w-4 h-4 mr-1.5" />
          Print / Save PDF
        </Button>
      </div>

      {/* A4 Sheet Frame (210mm wide) */}
      <div className="max-w-[210mm] mx-auto bg-white p-6 sm:p-8 rounded-[12px] shadow-sm border border-line print:border-none print:shadow-none print:p-2 print:max-w-none">
        {/* Sheet Title */}
        <div className="text-center pb-5 border-b border-line mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3 h-3" />
            <span>Official Table Standees</span>
          </div>
          <h1 className="font-display text-2xl font-black uppercase tracking-wider text-ink">
            {restaurantName}
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Dine-In Table Ordering QR Codes &bull; Scan with any smartphone camera &bull; No app download required
          </p>
        </div>

        {/* QR Grid (3 columns on A4) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 print:grid-cols-3 print:gap-4">
          {tables.map((table) => {
            const tableUrl = `${baseUrl}/${restaurantSlug}/${table.slug}`;
            const displayUrl = tableUrl.replace(/^https?:\/\//i, "").replace(/\/$/, "");

            return (
              <div
                key={table.id}
                className="rounded-[18px] border-2 border-dashed border-gray-400 p-4 flex flex-col items-center justify-between text-center bg-[#FAF7F2] page-break-inside-avoid relative overflow-hidden print:bg-[#FAF7F2]"
              >
                {/* Scissors cut-out indicator */}
                <div className="absolute top-2 right-2 text-gray-400 opacity-60">
                  <Scissors className="w-3 h-3" />
                </div>

                {/* Card Header: Dine-In & Restaurant */}
                <div className="w-full space-y-1 pt-1">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-primary block">
                    Dine-In Ordering
                  </span>
                  <h2 className="font-display text-base font-black text-ink leading-tight truncate px-1">
                    {restaurantName}
                  </h2>
                </div>

                {/* Table Badge */}
                <div className="my-2">
                  <div className="inline-flex items-center justify-center px-3.5 py-1 rounded-full bg-[#B8402A] text-white font-display font-black text-xs shadow-xs">
                    {table.label.toUpperCase()}
                    {table.section && (
                      <span className="ml-1 font-semibold opacity-90 text-[10px]">
                        &bull; {table.section.toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>

                {/* QR Code Container */}
                <div className="w-full bg-white rounded-[14px] p-2.5 border border-[#E7DFD3] shadow-xs my-1">
                  <div className="flex items-center justify-center gap-1 text-[9px] font-bold text-primary mb-1">
                    <Camera className="w-2.5 h-2.5" />
                    <span>POINT CAMERA TO SCAN</span>
                  </div>

                  {table.qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={table.qrDataUrl}
                      alt={`${table.label} QR`}
                      className="w-32 h-32 mx-auto object-contain"
                    />
                  ) : (
                    <div className="w-32 h-32 bg-gray-100 flex items-center justify-center text-xs text-muted mx-auto rounded-[8px]">
                      Generating QR...
                    </div>
                  )}

                  <p className="text-[8px] font-mono text-gray-500 truncate max-w-[170px] mx-auto mt-1">
                    {displayUrl}
                  </p>
                </div>

                {/* 3-Step Ordering Instructions */}
                <div className="w-full mt-2 p-2 rounded-[10px] bg-white border border-[#E7DFD3] space-y-1">
                  <p className="text-[8px] font-black uppercase text-[#B8402A] tracking-wider">
                    How To Order (3 Steps)
                  </p>
                  <div className="grid grid-cols-3 gap-1 text-center">
                    {ORDER_STEPS.map((step) => (
                      <div key={step.num} className="space-y-0.5">
                        <span className="inline-block w-3.5 h-3.5 rounded-full bg-[#B8402A] text-white text-[8px] font-black leading-[14px]">
                          {step.num}
                        </span>
                        <p className="text-[8px] font-bold text-ink leading-tight">
                          {step.title}
                        </p>
                        <p className="text-[7px] text-muted leading-tight">
                          {step.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Co-Branding */}
                <div className="w-full mt-2 pt-1.5 border-t border-[#E7DFD3] text-[8px] text-muted flex items-center justify-between">
                  <span className="font-bold text-ink">Powered by Cryemic POS</span>
                  <span>0% Commission</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Page Footer */}
        <div className="mt-8 pt-4 border-t border-line text-center text-[10px] text-muted flex items-center justify-between">
          <span className="font-bold">Powered by Cryemic Restaurant POS &amp; Table QR Platform</span>
          <span>Cut along dashed borders &amp; fold for table tents or insert into acrylic stands</span>
        </div>
      </div>
    </div>
  );
}
