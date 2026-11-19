"use client";

import { Printer, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableWithQR } from "../types";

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
      <div className="max-w-[210mm] mx-auto mb-6 p-4 rounded-[10px] bg-surface border border-line shadow-sm flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <a href={`/${restaurantSlug}/dashboard/qr`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Back to Dashboard
            </Button>
          </a>
          <div>
            <h2 className="text-sm font-bold text-ink leading-tight">
              A4 Table QR Print Sheet
            </h2>
            <p className="text-[11px] text-muted">
              Ready to print or save as PDF. Print on standard A4 paper or cardstock.
            </p>
          </div>
        </div>

        <Button onClick={handlePrint} size="sm">
          <Printer className="w-4 h-4 mr-1.5" />
          Print / Save PDF
        </Button>
      </div>

      {/* A4 Sheet Frame (210mm wide) */}
      <div className="max-w-[210mm] mx-auto bg-white p-8 rounded-[8px] shadow-sm border border-line print:border-none print:shadow-none print:p-4 print:max-w-none">
        {/* Sheet Title */}
        <div className="text-center pb-6 border-b border-line mb-6">
          <h1 className="font-display text-2xl font-bold uppercase tracking-wider text-ink">
            {restaurantName}
          </h1>
          <p className="text-xs text-muted mt-1">
            Table Ordering QR Codes · Scan with any smartphone camera · No app required
          </p>
        </div>

        {/* QR Grid (3 columns on A4) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 print:grid-cols-3 print:gap-4">
          {tables.map((table) => {
            const tableUrl = `${baseUrl}/${restaurantSlug}/${table.slug}`;

            return (
              <div
                key={table.id}
                className="p-5 rounded-[12px] border-2 border-dashed border-gray-300 flex flex-col items-center justify-between text-center bg-white page-break-inside-avoid print:border-gray-400"
              >
                {/* Brand & Table Title */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">
                    {restaurantName}
                  </span>
                  <h3 className="font-display text-xl font-black text-ink mt-0.5">
                    {table.label.toUpperCase()}
                  </h3>
                  {table.section && (
                    <span className="text-[10px] text-muted font-medium">
                      {table.section}
                    </span>
                  )}
                </div>

                {/* QR Code */}
                <div className="my-3 p-2 bg-white rounded-[8px] border border-line">
                  {table.qrDataUrl ? (
                    <img
                      src={table.qrDataUrl}
                      alt={`${table.label} QR`}
                      className="w-36 h-36 mx-auto object-contain"
                    />
                  ) : (
                    <div className="w-36 h-36 bg-gray-100 flex items-center justify-center text-xs text-muted">
                      QR Code
                    </div>
                  )}
                </div>

                {/* Instructions footer */}
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-ink">
                    Scan to View Menu &amp; Order
                  </p>
                  <p className="text-[9px] text-muted">
                    Pay at counter or via UPI when done
                  </p>
                  <p className="text-[8px] text-gray-400 font-mono mt-1">
                    {tableUrl}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Page Footer */}
        <div className="mt-8 pt-4 border-t border-line text-center text-[10px] text-muted flex items-center justify-between">
          <span>Powered by DineFlow POS</span>
          <span>Cut along dashed borders &amp; place on café tables</span>
        </div>
      </div>
    </div>
  );
}
