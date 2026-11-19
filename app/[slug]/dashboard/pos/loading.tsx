export default function POSLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-7 w-36 bg-line/60 rounded-[8px]" />
        <div className="h-9 w-32 bg-line/50 rounded-[8px]" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Category tabs */}
          <div className="flex gap-2 overflow-x-hidden pb-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-9 w-24 bg-surface border border-line rounded-[8px] shrink-0" />
            ))}
          </div>
          {/* Item grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-28 rounded-[10px] bg-surface border border-line p-3 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="h-4 w-3/4 bg-line/60 rounded-[4px]" />
                  <div className="h-3 w-1/2 bg-line/40 rounded-[4px]" />
                </div>
                <div className="h-5 w-16 bg-line/50 rounded-[4px]" />
              </div>
            ))}
          </div>
        </div>
        {/* Cart panel */}
        <div className="rounded-[12px] bg-surface border border-line p-4 space-y-4 h-[500px]">
          <div className="h-6 w-28 bg-line/60 rounded-[6px]" />
          <div className="space-y-3 pt-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-bg rounded-[8px] border border-line/40" />
            ))}
          </div>
          <div className="pt-16 space-y-2">
            <div className="h-4 w-full bg-line/40 rounded-[4px]" />
            <div className="h-10 w-full bg-line/60 rounded-[8px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
