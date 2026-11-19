export default function InventoryLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div className="space-y-2">
          <div className="h-7 w-36 bg-line/60 rounded-[8px]" />
          <div className="h-4 w-60 bg-line/40 rounded-[6px]" />
        </div>
        <div className="h-9 w-32 bg-line/60 rounded-[8px]" />
      </div>

      <div className="p-6 rounded-[12px] bg-surface border border-line space-y-4">
        <div className="flex gap-3">
          <div className="h-10 flex-1 bg-bg rounded-[8px] border border-line" />
          <div className="h-10 w-32 bg-bg rounded-[8px] border border-line" />
        </div>
        <div className="space-y-3 pt-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-12 w-full bg-bg rounded-[8px] border border-line/40" />
          ))}
        </div>
      </div>
    </div>
  );
}
