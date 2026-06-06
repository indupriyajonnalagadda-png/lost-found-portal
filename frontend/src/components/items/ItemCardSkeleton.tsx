export default function ItemCardSkeleton() {
  return (
    <div className="glass rounded-2xl border border-white/10 overflow-hidden animate-pulse">
      <div className="h-44 bg-white/5" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-1/3 bg-white/5 rounded-full" />
        <div className="h-5 w-4/5 bg-white/5 rounded-lg" />
        <div className="space-y-2">
          <div className="h-3 bg-white/5 rounded" />
          <div className="h-3 w-4/5 bg-white/5 rounded" />
        </div>
        <div className="pt-3 border-t border-white/5 space-y-2">
          <div className="h-3 w-3/5 bg-white/5 rounded" />
          <div className="h-3 w-2/5 bg-white/5 rounded" />
        </div>
      </div>
    </div>
  );
}
