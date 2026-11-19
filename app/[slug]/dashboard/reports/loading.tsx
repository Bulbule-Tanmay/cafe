export default function ReportsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div className="space-y-2">
          <div className="h-7 w-40 bg-line/60 rounded-[8px]" />
          <div className="h-4 w-60 bg-line/40 rounded-[6px]" />
        </div>
        <div className="h-9 w-64 bg-surface border border-line rounded-[8px]" />
      </div>

      {/* KPI stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-4 rounded-[12px] bg-surface border border-line space-y-2">
            <div className="h-3.5 w-20 bg-line/50 rounded-[4px]" />
            <div className="h-7 w-28 bg-line/70 rounded-[6px]" />
          </div>
        ))}
      </div>

      {/* Chart container */}
      <div className="p-6 rounded-[12px] bg-surface border border-line space-y-4">
        <div className="h-5 w-36 bg-line/60 rounded-[4px]" />
        <div className="h-64 bg-bg rounded-[8px] border border-line/40" />
      </div>
    </div>
  );
}
