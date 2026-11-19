export default function TablesLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between pb-4 border-b border-line">
        <div className="space-y-2">
          <div className="h-7 w-36 bg-line/60 rounded-[8px]" />
          <div className="h-4 w-52 bg-line/40 rounded-[6px]" />
        </div>
        <div className="h-9 w-28 bg-line/50 rounded-[8px]" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <div
            key={i}
            className="p-4 rounded-[12px] bg-surface border border-line flex flex-col items-center justify-center space-y-3 h-36"
          >
            <div className="w-10 h-10 rounded-full bg-bg border border-line" />
            <div className="h-4 w-16 bg-line/60 rounded-[4px]" />
            <div className="h-3 w-12 bg-line/40 rounded-[4px]" />
          </div>
        ))}
      </div>
    </div>
  );
}
