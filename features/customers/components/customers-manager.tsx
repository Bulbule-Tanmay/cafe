"use client";

import React, { useState } from "react";
import { CustomerRecord } from "../types";
import { exportCustomersCsvAction } from "../actions";
import { formatINR } from "@/lib/money";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Users,
  Search,
  Download,
  Calendar,
  IndianRupee,
  Repeat,
  Loader2,
} from "lucide-react";

interface CustomersManagerProps {
  slug: string;
  customers: CustomerRecord[];
}

export function CustomersManager({ slug, customers: initialCustomers }: CustomersManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const filteredCustomers = initialCustomers.filter((c) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const nameMatch = c.name?.toLowerCase().includes(term);
    const phoneMatch = c.phone.includes(term);
    return nameMatch || phoneMatch;
  });

  const totalCustomers = initialCustomers.length;
  const repeatDiners = initialCustomers.filter((c) => c.visits > 1).length;
  const totalSpend = initialCustomers.reduce((acc, c) => acc + c.total_spent, 0);

  const handleExportCsv = async () => {
    setIsExporting(true);
    const res = await exportCustomersCsvAction(slug);
    setIsExporting(false);

    if (res.success && res.data) {
      const blob = new Blob([res.data.csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", res.data.filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <span className="text-muted text-xs font-medium flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-primary" />
            Total Diners
          </span>
          <span className="text-2xl font-bold font-display text-ink mt-1 block">
            {totalCustomers}
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-muted text-xs font-medium flex items-center gap-1.5">
            <Repeat className="w-3.5 h-3.5 text-success" />
            Repeat Diners
          </span>
          <span className="text-2xl font-bold font-display text-ink mt-1 block">
            {repeatDiners}{" "}
            <span className="text-xs font-normal text-muted">
              ({totalCustomers > 0 ? Math.round((repeatDiners / totalCustomers) * 100) : 0}%)
            </span>
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-muted text-xs font-medium flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-primary" />
            Total Diner Spend
          </span>
          <span className="text-2xl font-bold font-display text-ink mt-1 block tabular-nums">
            {formatINR(totalSpend)}
          </span>
        </Card>
      </div>

      {/* Directory Table */}
      <Card className="p-6">
        <CardHeader className="p-0 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Customer Directory</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Diners registered through table QR ordering and counter staff billing.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-48 sm:w-64">
              <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name or phone..."
                className="pl-8 text-xs py-1.5 h-8"
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              disabled={isExporting || totalCustomers === 0}
              className="text-xs h-8"
            >
              {isExporting ? (
                <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 mr-1" />
              )}
              <span>Export CSV</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0 pt-4 border-t border-line/60">
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-10 text-xs text-muted border border-dashed border-line rounded-[8px]">
              No customer records found matching your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-muted font-medium">
                    <th className="pb-2.5">Customer Name</th>
                    <th className="pb-2.5">Phone Number</th>
                    <th className="pb-2.5">Total Visits</th>
                    <th className="pb-2.5">Lifetime Spend</th>
                    <th className="pb-2.5 text-right">Last Visit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/40">
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-bg/50">
                      <td className="py-2.5 font-semibold text-ink">
                        {customer.name || "Guest Diner"}
                      </td>
                      <td className="py-2.5 font-mono text-muted">{customer.phone}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded-[4px] bg-bg border border-line text-ink font-semibold">
                          {customer.visits} {customer.visits === 1 ? "visit" : "visits"}
                        </span>
                      </td>
                      <td className="py-2.5 font-semibold text-ink tabular-nums">
                        {formatINR(customer.total_spent)}
                      </td>
                      <td className="py-2.5 text-right text-muted tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-muted/60" />
                          {new Date(customer.last_visit).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
