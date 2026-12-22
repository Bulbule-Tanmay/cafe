"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import { Printer, Sparkles, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TableTentGeneratorClient() {
  const [cafeName, setCafeName] = useState("Artisan Roasters & Bakery");
  const [tableNumber, setTableNumber] = useState("Table 04");
  const [targetUrl, setTargetUrl] = useState("https://cryemic.in/cafe-mocha/table-4");
  const [wifiDetails, setWifiDetails] = useState("Guest WiFi: Artisan-Guest / Pass: coffee123");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    async function updateQR() {
      if (!targetUrl.startsWith("http")) return;
      try {
        const url = await QRCode.toDataURL(targetUrl, {
          margin: 1,
          width: 320,
          color: {
            dark: "#0f1a0c",
            light: "#FFFFFF",
          },
        });
        setQrDataUrl(url);
      } catch (err) {
        console.error("QR Error", err);
      }
    }
    updateQR();
  }, [targetUrl]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#d7e3d0] shadow-xs space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Input Controls */}
        <div className="md:col-span-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0f1a0c] mb-1">
              Café / Brand Name
            </label>
            <input
              type="text"
              value={cafeName}
              onChange={(e) => setCafeName(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0f1a0c] mb-1">
              Table Identifier
            </label>
            <input
              type="text"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="e.g. Table 04 or Counter Bar"
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0f1a0c] mb-1">
              Target Menu URL
            </label>
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0f1a0c] mb-1">
              Optional Guest Wi-Fi Note
            </label>
            <input
              type="text"
              value={wifiDetails}
              onChange={(e) => setWifiDetails(e.target.value)}
              placeholder="Network name and password"
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c]"
            />
          </div>

          <div className="pt-2">
            <Button
              onClick={handlePrint}
              className="w-full text-xs font-bold bg-[#167a00] hover:bg-[#0f5c00] text-white flex items-center justify-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print Table Tent Card</span>
            </Button>
          </div>
        </div>

        {/* Printable Card Preview */}
        <div className="md:col-span-6 flex justify-center">
          <div className="w-full max-w-[280px] bg-white border-2 border-[#0f1a0c] rounded-3xl p-6 text-center space-y-4 shadow-md select-none print:shadow-none print:border-black">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#167a00] block">
                {cafeName}
              </span>
              <h3 className="font-display font-black text-xl text-[#0f1a0c]">
                {tableNumber}
              </h3>
            </div>

            <div className="p-3 bg-[#eef7e7] rounded-2xl border border-[#d7e3d0] inline-block mx-auto">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`QR Code for ${tableNumber}`}
                  className="w-40 h-40 mx-auto"
                />
              ) : (
                <div className="w-40 h-40 bg-white flex items-center justify-center text-xs">
                  Generating...
                </div>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold text-[#0f1a0c]">
                Scan to View Menu &amp; Order
              </p>
              <p className="text-[10px] text-[#3b4836]">
                No app download required · 1-tap browser ordering
              </p>
            </div>

            {wifiDetails && (
              <div className="pt-2 border-t border-[#d7e3d0] flex items-center justify-center gap-1.5 text-[9px] text-[#3b4836] font-semibold">
                <Wifi className="w-3 h-3 text-[#167a00]" />
                <span>{wifiDetails}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}