export function SetupCardSkeleton() {
  return (
    <div role="status" className="rounded-3xl bg-bg-soft p-48">
      <span className="sr-only">불러오는 중</span>
      <div
        aria-hidden
        className="flex items-center gap-32 motion-safe:animate-pulse min-[1152px]:gap-64"
      >
        <div className="size-[320px] shrink-0 rounded-full bg-bg-well" />
        <div className="flex flex-1 flex-col gap-24">
          <div className="flex flex-col gap-4">
            <div className="h-[42px] w-[240px] rounded-md bg-bg-well" />
            <div className="h-[21px] w-[200px] rounded-md bg-bg-well" />
          </div>
          <div className="flex items-center gap-16">
            <div className="mr-auto h-[58px] w-[120px] rounded-md bg-bg-well" />
            <div className="h-control w-[88px] rounded-full bg-bg-well" />
            <div className="h-control w-[88px] rounded-full bg-bg-well" />
            <div className="h-control w-[88px] rounded-full bg-bg-well" />
          </div>
          <div className="flex items-center gap-16">
            <div className="h-[56px] w-[168px] rounded-full bg-bg-well" />
            <div className="h-[56px] w-[168px] rounded-full bg-bg-well" />
            <div className="h-[56px] flex-1 rounded-xl bg-bg-well" />
          </div>
        </div>
      </div>
    </div>
  );
}
