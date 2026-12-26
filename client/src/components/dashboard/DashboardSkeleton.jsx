import Card from "../ui/Card.jsx";
import Skeleton from "../ui/Skeleton.jsx";

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      aria-busy="true"
      className="space-y-6"
    >
      {/* Header Skeleton */}
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap justify-between gap-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-36" />
        </div>

        <Skeleton className="mt-6 h-9 w-3/4 max-w-80" />
        <Skeleton className="mt-4 h-4 w-full max-w-lg" />
        <Skeleton className="mt-2 h-4 w-2/3 max-w-sm" />
      </div>

      {/* Statistics Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index}>
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="size-12 rounded-xl" />
            </div>

            <Skeleton className="mt-3 h-9 w-16" />

            <div className="mt-4 border-t border-border pt-3">
              <Skeleton className="h-3 w-3/4" />
            </div>
          </Card>
        ))}
      </div>

      {/* Analytics Skeleton */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Card className="min-w-0 xl:col-span-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="mt-2 h-4 w-48 max-w-full" />

          <div className="flex h-64 items-center justify-center">
            <div className="size-44 rounded-full border-[24px] border-skeleton motion-safe:animate-pulse" />
          </div>

          <div className="space-y-4 border-t border-border pt-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        </Card>

        <Card className="min-w-0 xl:col-span-3">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="mt-2 h-4 w-48 max-w-full" />

          <div className="mt-6 space-y-4">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="rounded-xl border border-border p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-11 shrink-0" />

                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>

                <Skeleton className="mt-5 h-3 w-full" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Upcoming Tasks Skeleton */}
      <Card>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="mt-2 h-4 w-56 max-w-full" />

        <div className="mt-6 space-y-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      </Card>

      <span className="sr-only">Loading dashboard...</span>
    </div>
  );
}

export default DashboardSkeleton;
