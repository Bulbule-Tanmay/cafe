export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-6 w-48 bg-line rounded" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-line rounded-xl" />
        ))}
      </div>
      <div className="h-64 bg-line rounded-xl" />
    </div>
  );
}
