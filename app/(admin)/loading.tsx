export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-56 rounded-lg bg-white/[0.06]" />
          <div className="h-4 w-80 max-w-full rounded-md bg-white/[0.04]" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-10 w-32 rounded-xl bg-[#DAA640]/10 border border-[#DAA640]/20" />
          <div className="h-10 w-28 rounded-xl bg-white/[0.05] border border-white/10" />
        </div>
      </div>

      {/* KPI cards skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-[132px] rounded-2xl bg-[#0B0B0D] border border-white/10 p-4 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-20 rounded bg-white/[0.06]" />
              <div className="h-8 w-8 rounded-xl bg-white/[0.05]" />
            </div>
            <div className="h-7 w-24 rounded bg-white/[0.08]" />
            <div className="h-4 w-full rounded bg-white/[0.04]" />
          </div>
        ))}
      </div>

      {/* Main panel skeleton */}
      <div className="rounded-2xl bg-[#0B0B0D] border border-white/10 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-5 w-44 rounded bg-white/[0.07]" />
          <div className="h-8 w-28 rounded-lg bg-white/[0.05]" />
        </div>
        <div className="space-y-2.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 w-full rounded-xl bg-white/[0.03] border border-white/5" />
          ))}
        </div>
      </div>
    </div>
  )
}
