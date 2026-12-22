"use client";

import { useState } from "react";
import { DollarSign, Save, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MenuItem } from "../types";
import { bulkUpdatePricesAction } from "../actions";

interface BulkPriceModalProps {
  slug: string;
  items: MenuItem[];
}

export function BulkPriceModal({ slug, items }: BulkPriceModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [prices, setPrices] = useState<Record<string, number>>(
    Object.fromEntries(items.map((i) => [i.id, i.price]))
  );

  const handlePriceChange = (id: string, val: number) => {
    setPrices((prev) => ({ ...prev, [id]: val }));
  };

  const handleSave = async () => {
    setLoading(true);
    const payload = {
      items: Object.entries(prices).map(([id, price]) => ({
        id,
        price,
      })),
    };

    const res = await bulkUpdatePricesAction(slug, payload);
    setLoading(false);

    if (res.success) {
      setIsOpen(false);
    } else {
      alert(res.error || "Failed to update prices");
    }
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)} size="sm" variant="outline">
        <DollarSign className="w-3.5 h-3.5 mr-1" />
        Bulk Price Edit
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-2xl bg-surface rounded-[12px] border border-line shadow-lg overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Bulk Price Editor
                </h3>
                <p className="text-xs text-muted">
                  Quickly review and adjust prices across your entire food & beverage menu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#eef7e7] text-muted font-medium border-b border-line">
                  <tr>
                    <th className="px-4 py-2.5">Item Name</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5 w-36">Price (₹ INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#eef7e7]/60">
                      <td className="px-4 py-2 font-medium text-ink">{item.name}</td>
                      <td className="px-4 py-2 text-muted">{item.category_name}</td>
                      <td className="px-4 py-2">
                        <div className="flex items-center">
                          <span className="h-8 px-2 flex items-center text-xs text-muted bg-[#eef7e7] border border-r-0 border-line rounded-l-[6px]">
                            ₹
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={prices[item.id] ?? item.price}
                            onChange={(e) => handlePriceChange(item.id, Number(e.target.value))}
                            className="h-8 w-24 px-2 text-xs font-bold tabular-nums border border-line rounded-r-[6px] bg-surface focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-line flex items-center justify-end gap-2 bg-[#eef7e7]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} size="sm" disabled={loading}>
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                <Save className="w-3.5 h-3.5 mr-1.5" />
                Save All Prices
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
