"use client";

import { useState } from "react";
import Link from "next/link";
import {
  QrCode,
  Printer,
  Plus,
  Users,
  MapPin,
  Trash2,
  CheckCircle,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TableWithQR } from "../types";
import { deleteTableAction, toggleTableActiveAction } from "../actions";
import { TableFormDialog } from "./table-form-dialog";
import { QRModal } from "./qr-modal";

interface TablesManagerProps {
  restaurantId: string;
  slug: string;
  tables: TableWithQR[];
  baseUrl: string;
}

export function TablesManager({
  restaurantId,
  slug,
  tables,
  baseUrl,
}: TablesManagerProps) {
  const [selectedSection, setSelectedSection] = useState<string>("all");

  const sections = Array.from(
    new Set(tables.map((t) => t.section).filter(Boolean))
  ) as string[];

  const filteredTables = tables.filter((t) => {
    if (selectedSection === "all") return true;
    return t.section === selectedSection;
  });

  const handleDelete = async (tableId: string, label: string) => {
    if (!window.confirm(`Are you sure you want to delete ${label}?`)) return;
    await deleteTableAction(tableId, slug);
  };

  const handleToggleActive = async (tableId: string, current: boolean) => {
    await toggleTableActiveAction(tableId, slug, !current);
  };

  return (
    <div className="space-y-6">
      {/* Header and Print Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Tables &amp; QR Codes
          </h1>
          <p className="text-xs text-muted">
            Manage café seating capacity, digital QR links, and batch print sheets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/${slug}/dashboard/qr/print`} target="_blank">
            <Button size="sm" variant="secondary">
              <Printer className="w-3.5 h-3.5 mr-1.5" />
              Print A4 Sheet
            </Button>
          </Link>
          <TableFormDialog restaurantId={restaurantId} restaurantSlug={slug} />
        </div>
      </div>

      {/* Filter Toolbar */}
      {sections.length > 0 && (
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
          <button
            type="button"
            onClick={() => setSelectedSection("all")}
            className={`px-3 py-1.5 rounded-[6px] font-medium transition-colors ${
              selectedSection === "all"
                ? "bg-primary text-white"
                : "bg-surface text-muted hover:text-ink border border-line"
            }`}
          >
            All Sections ({tables.length})
          </button>
          {sections.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSelectedSection(sec)}
              className={`px-3 py-1.5 rounded-[6px] font-medium transition-colors ${
                selectedSection === sec
                  ? "bg-primary text-white"
                  : "bg-surface text-muted hover:text-ink border border-line"
              }`}
            >
              {sec} ({tables.filter((t) => t.section === sec).length})
            </button>
          ))}
        </div>
      )}

      {/* Tables Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTables.length === 0 ? (
          <div className="col-span-full p-12 text-center text-muted bg-surface rounded-[12px] border border-line">
            No tables set up yet. Click &quot;Add Table&quot; to generate your first QR code.
          </div>
        ) : (
          filteredTables.map((table) => {
            const tableOrderingUrl = `${baseUrl}/${slug}/${table.slug}`;

            return (
              <Card
                key={table.id}
                className={`p-4 transition-all ${
                  !table.is_active ? "opacity-60 bg-[#FAF7F2]/60" : "hover:border-[#D5CABE]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-base text-ink">
                        {table.label}
                      </span>
                      <Badge variant={table.is_active ? "success" : "secondary"} className="text-[9px] py-0 px-1 font-bold">
                        {table.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-muted">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {table.seats} Seats
                      </span>
                      {table.section && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {table.section}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] font-mono text-muted truncate">
                      /{slug}/{table.slug}
                    </p>
                  </div>

                  {/* QR Thumbnail & Modal trigger */}
                  {table.qrDataUrl && (
                    <QRModal
                      restaurantSlug={slug}
                      tableLabel={table.label}
                      tableSlug={table.slug}
                      qrDataUrl={table.qrDataUrl}
                      fullUrl={tableOrderingUrl}
                      triggerButton={
                        <div
                          className="w-16 h-16 p-1 bg-white rounded-[8px] border border-line shadow-xs hover:border-primary shrink-0 transition-colors"
                          title="Click to view and download QR code"
                        >
                          <img
                            src={table.qrDataUrl}
                            alt={table.label}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      }
                    />
                  )}
                </div>

                {/* Footer Actions */}
                <div className="mt-4 pt-3 border-t border-line flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {table.qrDataUrl && (
                      <QRModal
                        restaurantSlug={slug}
                        tableLabel={table.label}
                        tableSlug={table.slug}
                        qrDataUrl={table.qrDataUrl}
                        fullUrl={tableOrderingUrl}
                      />
                    )}

                    <a
                      href={tableOrderingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-[6px] border border-line text-muted hover:text-ink hover:bg-bg transition-colors"
                      title="Test live table URL"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <TableFormDialog
                      restaurantId={restaurantId}
                      restaurantSlug={slug}
                      existingTable={table}
                    />

                    <button
                      type="button"
                      onClick={() => handleDelete(table.id, table.label)}
                      className="p-1.5 rounded-[6px] border border-line text-muted hover:text-danger hover:bg-bg transition-colors"
                      title="Delete table"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
