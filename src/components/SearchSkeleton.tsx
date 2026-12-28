"use client";

export function SearchSkeleton({ variant }: { variant: "list" | "card" }) {
  if (variant === "card") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading company verification record"
        className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="flex items-start gap-3.5">
          <div className="skeleton-shimmer h-11 w-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2.5">
            <div className="skeleton-shimmer h-5 w-2/3 rounded" />
            <div className="flex gap-2">
              <div className="skeleton-shimmer h-5 w-44 rounded" />
              <div className="skeleton-shimmer h-5 w-16 rounded-full" />
            </div>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="skeleton-shimmer h-16 rounded-lg" />
          <div className="skeleton-shimmer h-16 rounded-lg" />
          <div className="skeleton-shimmer h-16 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      aria-label="Searching matching companies"
      className="mt-6 space-y-2.5"
    >
      <div className="skeleton-shimmer h-4 w-40 rounded" />
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex items-start gap-3">
            <div className="skeleton-shimmer h-9 w-9 shrink-0 rounded-lg" />
            <div className="flex-1 space-y-2">
              <div className="skeleton-shimmer h-4 w-1/2 rounded" />
              <div className="flex gap-2">
                <div className="skeleton-shimmer h-5 w-40 rounded" />
                <div className="skeleton-shimmer h-5 w-14 rounded-full" />
              </div>
              <div className="skeleton-shimmer h-3 w-2/3 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
