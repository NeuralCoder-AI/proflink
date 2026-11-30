export function CourseCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border border-border-soft bg-white overflow-hidden shadow-2xs animate-pulse">
      <div className="h-48 bg-slate-200/80" />
      <div className="p-5 space-y-3.5">
        <div className="flex justify-between">
          <div className="h-5 w-24 rounded bg-slate-200" />
          <div className="h-4 w-16 rounded bg-slate-100" />
        </div>
        <div className="h-5 w-full rounded bg-slate-200" />
        <div className="h-4 w-4/5 rounded bg-slate-100" />
        <div className="pt-3 border-t border-border-soft flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-slate-200" />
          <div className="space-y-1.5 flex-1">
            <div className="h-3 w-28 rounded bg-slate-200" />
            <div className="h-2.5 w-16 rounded bg-slate-100" />
          </div>
        </div>
        <div className="pt-2 flex justify-between items-center">
          <div className="h-4 w-20 rounded bg-slate-200" />
          <div className="h-5 w-14 rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export function KpiSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-border-soft bg-white p-5 space-y-3 animate-pulse"
        >
          <div className="h-3.5 w-24 rounded bg-slate-200" />
          <div className="h-7 w-20 rounded bg-slate-200" />
          <div className="h-3 w-32 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

