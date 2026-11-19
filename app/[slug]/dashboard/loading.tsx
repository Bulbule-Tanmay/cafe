export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Page Title skeleton */}
      <div className="flex items-center justify-between pb-4 border-b border-line">
        <div className="space-y-2">
          <div className="h-7 w-48 bg-line/60 rounded-[8px]" />
          <div className="h-4 w-72 bg-line/40 rounded-[6px]" />
        </div>
        <div className="h-9 w-28 bg-line/50 rounded-[8px]" />
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-4 rounded-[12px] bg-surface border border-line space-y-3">
            <div className="h-4 w-24 bg-line/50 rounded-[4px]" />
            <div className="h-8 w-32 bg-line/70 rounded-[6px]" />
            <div className="h-3 w-40 bg-line/40 rounded-[4px]" />
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="p-6 rounded-[12px] bg-surface border border-line space-y-4">
        <div className="h-5 w-40 bg-line/60 rounded-[4px]" />
        <div className="space-y-3 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 w-full bg-bg rounded-[8px] border border-line/50" />
          ))}
        </div>
      </div>
    </div>
  );
}
