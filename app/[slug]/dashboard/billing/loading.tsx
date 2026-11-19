export default function BillingLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between pb-4 border-b border-line">
        <div className="space-y-2">
          <div className="h-7 w-32 bg-line/60 rounded-[8px]" />
          <div className="h-4 w-52 bg-line/40 rounded-[6px]" />
        </div>
        <div className="h-9 w-28 bg-line/50 rounded-[8px]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 rounded-[12px] bg-surface border border-line flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-5 w-32 bg-line/60 rounded-[4px]" />
                <div className="h-3.5 w-48 bg-line/40 rounded-[4px]" />
              </div>
              <div className="h-9 w-24 bg-line/50 rounded-[8px]" />
            </div>
          ))}
        </div>
        <div className="rounded-[12px] bg-surface border border-line p-5 space-y-4 h-[420px]">
          <div className="h-5 w-32 bg-line/60 rounded-[6px]" />
          <div className="space-y-3 pt-2">
            <div className="h-10 w-full bg-bg rounded-[8px]" />
            <div className="h-10 w-full bg-bg rounded-[8px]" />
            <div className="h-10 w-full bg-bg rounded-[8px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
