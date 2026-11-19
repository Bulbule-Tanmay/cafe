export default function MenuLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between pb-4 border-b border-line">
        <div className="space-y-2">
          <div className="h-7 w-36 bg-line/60 rounded-[8px]" />
          <div className="h-4 w-56 bg-line/40 rounded-[6px]" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 bg-line/50 rounded-[8px]" />
          <div className="h-9 w-28 bg-line/60 rounded-[8px]" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 rounded-[12px] bg-surface border border-line p-3 space-y-2">
          <div className="h-4 w-20 bg-line/50 rounded-[4px] mb-3" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 w-full bg-bg rounded-[6px]" />
          ))}
        </div>
        <div className="md:col-span-3 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="p-4 rounded-[12px] bg-surface border border-line flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-5 w-40 bg-line/60 rounded-[4px]" />
                <div className="h-3.5 w-64 bg-line/40 rounded-[4px]" />
              </div>
              <div className="h-7 w-16 bg-line/50 rounded-[6px]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
