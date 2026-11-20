export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[10px] bg-line" />
        <div className="space-y-2">
          <div className="h-6 w-48 bg-line rounded" />
          <div className="h-3 w-72 bg-line rounded" />
        </div>
      </div>
      <div className="h-48 bg-line rounded-xl" />
    </div>
  );
}
