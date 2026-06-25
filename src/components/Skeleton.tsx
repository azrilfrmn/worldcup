export function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-md ${className}`} />;
}

export function StatSkeleton() {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-3 sm:p-4 animate-rise">
      <SkeletonLine className="mx-auto mb-3 h-7 w-7 rounded-full" />
      <SkeletonLine className="mx-auto mb-2 h-7 w-16" />
      <SkeletonLine className="mx-auto h-3 w-24" />
    </div>
  );
}

export function MatchSkeleton() {
  return (
    <div className="grid gap-3 rounded-lg border border-gray-800 bg-gray-900 p-3 sm:flex sm:items-center sm:justify-between sm:p-4 animate-rise">
      <SkeletonLine className="h-5 w-20" />
      <div className="grid min-w-0 grid-cols-[1fr_auto_1fr] items-center gap-2 sm:flex sm:gap-6">
        <div className="flex items-center justify-end gap-2 sm:w-36">
          <SkeletonLine className="h-4 w-24" />
          <SkeletonLine className="h-5 w-6 rounded-sm" />
        </div>
        <SkeletonLine className="h-7 w-16" />
        <div className="flex items-center gap-2 sm:w-36">
          <SkeletonLine className="h-5 w-6 rounded-sm" />
          <SkeletonLine className="h-4 w-24" />
        </div>
      </div>
      <SkeletonLine className="h-4 w-16" />
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900 animate-rise">
      <div className="border-b border-gray-800 bg-gray-800/50 px-4 py-3">
        <SkeletonLine className="h-4 w-24" />
      </div>
      <div className="space-y-3 p-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <SkeletonLine className="h-5 w-5 rounded-full" />
            <SkeletonLine className="h-4 flex-1" />
            <SkeletonLine className="h-4 w-10" />
          </div>
        ))}
      </div>
    </div>
  );
}
