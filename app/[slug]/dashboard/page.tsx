import Link from "next/link";
import { Plus, Coffee, Check, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function DashboardLiveOrdersPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Sample orders matching authentic Indian café flow
  const sampleOrders = [
    {
      id: "ord-1",
      orderNo: "0014",
      table: "Table 1 (Window Seat)",
      timeAgo: "3m ago",
      source: "QR",
      status: "New",
      items: [
        { name: "Signature Cafe Mocha", qty: 2, note: "Oat milk" },
        { name: "French Butter Croissant", qty: 1, note: "Warm it up" },
      ],
      total: "₹565",
    },
    {
      id: "ord-2",
      orderNo: "0013",
      table: "Table 4 (Courtyard)",
      timeAgo: "9m ago",
      source: "Staff",
      status: "Preparing",
      items: [
        { name: "Mumbai Masala Grilled Toastie", qty: 2, note: "Extra crispy" },
        { name: "18-Hour Steeped Cold Brew", qty: 1 },
      ],
      total: "₹580",
    },
    {
      id: "ord-3",
      orderNo: "0012",
      table: "Table 2 (Main Hall)",
      timeAgo: "18m ago",
      source: "QR",
      status: "Ready",
      items: [
        { name: "Vietnamese Condensed Milk Iced Coffee", qty: 2 },
        { name: "Dark Chocolate Sea Salt Brownie", qty: 1 },
      ],
      total: "₹615",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top action row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Live Orders
          </h1>
          <p className="text-xs text-muted">
            Incoming customer QR orders and staff tickets in realtime.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/${slug}/dashboard/pos`}>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1.5" />
              New Order (POS)
            </Button>
          </Link>
        </div>
      </div>

      {/* Kanban Order Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* New / Pending Column */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-line">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
              <h2 className="text-sm font-semibold text-ink">New Orders</h2>
            </div>
            <span className="text-xs font-bold text-muted tabular-nums">1</span>
          </div>

          {sampleOrders
            .filter((o) => o.status === "New")
            .map((order) => (
              <Card key={order.id} className="border-primary/40 shadow-xs">
                <CardHeader className="p-3.5 pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-primary">
                        #{order.orderNo}
                      </span>
                      <Badge variant="primary" className="text-[10px] py-0">
                        {order.source}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-muted flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {order.timeAgo}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-ink mt-1">{order.table}</p>
                </CardHeader>
                <CardContent className="p-3.5 pt-0 space-y-2">
                  <div className="divide-y divide-line/60 text-xs">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="py-1.5 flex justify-between items-start">
                        <div>
                          <span className="font-medium text-ink">
                            {item.qty} × {item.name}
                          </span>
                          {item.note && (
                            <p className="text-[11px] text-muted italic">↳ {item.note}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-line flex items-center justify-between">
                    <span className="text-xs font-bold text-ink tabular-nums">
                      {order.total}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" className="h-7 text-xs px-2.5">
                        Reject
                      </Button>
                      <Button size="sm" className="h-7 text-xs px-3">
                        Accept
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>

        {/* Preparing Column */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-line">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-accent" />
              <h2 className="text-sm font-semibold text-ink">Preparing</h2>
            </div>
            <span className="text-xs font-bold text-muted tabular-nums">1</span>
          </div>

          {sampleOrders
            .filter((o) => o.status === "Preparing")
            .map((order) => (
              <Card key={order.id}>
                <CardHeader className="p-3.5 pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-ink">
                        #{order.orderNo}
                      </span>
                      <Badge variant="outline" className="text-[10px] py-0">
                        {order.source}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-muted flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {order.timeAgo}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-ink mt-1">{order.table}</p>
                </CardHeader>
                <CardContent className="p-3.5 pt-0 space-y-2">
                  <div className="divide-y divide-line/60 text-xs">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="py-1.5 flex justify-between items-start">
                        <span className="font-medium text-ink">
                          {item.qty} × {item.name}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-line flex items-center justify-between">
                    <span className="text-xs font-bold text-ink tabular-nums">
                      {order.total}
                    </span>
                    <Button size="sm" variant="secondary" className="h-7 text-xs px-3">
                      Mark Ready
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>

        {/* Ready Column */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-line">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-success" />
              <h2 className="text-sm font-semibold text-ink">Ready to Serve</h2>
            </div>
            <span className="text-xs font-bold text-muted tabular-nums">1</span>
          </div>

          {sampleOrders
            .filter((o) => o.status === "Ready")
            .map((order) => (
              <Card key={order.id} className="bg-[#FAF7F2]/50">
                <CardHeader className="p-3.5 pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-ink">
                        #{order.orderNo}
                      </span>
                      <Badge variant="success" className="text-[10px] py-0">
                        Ready
                      </Badge>
                    </div>
                    <span className="text-[11px] text-muted flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {order.timeAgo}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-ink mt-1">{order.table}</p>
                </CardHeader>
                <CardContent className="p-3.5 pt-0 space-y-2">
                  <div className="divide-y divide-line/60 text-xs">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="py-1.5 flex justify-between items-start">
                        <span className="font-medium text-ink">
                          {item.qty} × {item.name}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-line flex items-center justify-between">
                    <span className="text-xs font-bold text-ink tabular-nums">
                      {order.total}
                    </span>
                    <Button size="sm" variant="secondary" className="h-7 text-xs px-3">
                      Mark Served
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
    </div>
  );
}
