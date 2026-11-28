export function WorkspaceContentSkeleton() {
  return (
    <div
      className="space-y-6 animate-pulse"
      aria-busy="true"
      aria-label="콘텐츠를 불러오는 중입니다"
    >
      {/* Inline View Header Skeleton */}
      <div className="bg-surface border border-line rounded-[6px] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-[6px] bg-line dark:bg-elevated" />
          <div className="space-y-2">
            <div className="h-5 w-44 rounded bg-line dark:bg-elevated" />
            <div className="h-3.5 w-64 rounded bg-sub" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-24 rounded bg-sub" />
          <div className="h-9 w-9 rounded-[4px] bg-line dark:bg-elevated" />
        </div>
      </div>

      {/* Inline KPI Strip Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="bg-surface border border-line rounded-[6px] p-5 space-y-3"
          >
            <div className="h-3.5 w-24 rounded bg-sub" />
            <div className="h-7 w-32 rounded bg-line dark:bg-elevated" />
            <div className="h-3 w-40 rounded bg-sub" />
          </div>
        ))}
      </div>

      {/* Master-Detail Content Panel Skeleton */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-[360px] shrink-0 bg-surface border border-line rounded-[6px] p-4 space-y-3">
          <div className="h-10 w-full rounded-[4px] bg-sub" />
          <div className="grid grid-cols-2 gap-2">
            <div className="h-9 rounded-[4px] bg-sub" />
            <div className="h-9 rounded-[4px] bg-sub" />
          </div>
          <div className="space-y-2 pt-2">
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-12 w-full rounded-[4px] bg-elevated border border-[#F1F5F9] dark:border-line-strong"
              />
            ))}
          </div>
        </div>

        <div className="flex-1 w-full bg-surface border border-line rounded-[6px] p-6 space-y-5 min-h-[420px]">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div className="h-6 w-52 rounded bg-line dark:bg-elevated" />
            <div className="h-8 w-24 rounded bg-sub" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((cell) => (
              <div
                key={cell}
                className="h-20 rounded-[6px] bg-elevated border border-[#F1F5F9] dark:border-line-strong"
              />
            ))}
          </div>
          <div className="h-44 w-full rounded-[6px] bg-elevated border border-[#F1F5F9] dark:border-line-strong" />
        </div>
      </div>
    </div>
  );
}

export function GateViewSkeleton() {
  return (
    <div
      className="min-h-screen bg-canvas px-4 sm:px-6 py-10"
      aria-busy="true"
      aria-label="화면을 준비하는 중입니다"
    >
      <div className="max-w-5xl mx-auto">
        <WorkspaceContentSkeleton />
      </div>
    </div>
  );
}
