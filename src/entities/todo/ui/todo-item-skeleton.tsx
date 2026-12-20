export function TodoItemSkeleton() {
  return (
    <div className="flex h-[86px] items-center gap-16 border-b border-border-subtle px-20 py-16">
      <div className="size-24 shrink-0 rounded-full bg-bg-well" />
      <div className="flex flex-1 flex-col gap-8">
        <div className="h-[20px] w-1/2 rounded-md bg-bg-well" />
        <div className="h-[16px] w-1/3 rounded-md bg-bg-well" />
      </div>
    </div>
  );
}
