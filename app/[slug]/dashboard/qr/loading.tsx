export default function QrLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between pb-4 border-b border-line">
        <div className="space-y-2">
          <div className="h-7 w-44 bg-line/60 rounded-[8px]" />
          <div className="h-4 w-64 bg-line/40 rounded-[6px]" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 bg-line/50 rounded-[8px]" />
          <div className="h-9 w-32 bg-line/60 rounded-[8px]" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="p-4 rounded-[12px] bg-surface border border-line flex flex-col items-center space-y-3 text-center">
            <div className="h-5 w-24 bg-line/60 rounded-[4px]" />
            <div className="w-40 h-40 bg-bg rounded-[8px] border border-line flex items-center justify-center">
              <div className="w-24 h-24 bg-line/40 rounded-[6px]" />
            </div>
            <div className="h-8 w-full bg-line/40 rounded-[6px]" />
          </div>
        ))}
      </div>
    </div>
  );
}
