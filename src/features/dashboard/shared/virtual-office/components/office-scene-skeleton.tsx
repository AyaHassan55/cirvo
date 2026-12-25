import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

interface OfficeSceneSkeletonProps {
    label: string;
}

export function OfficeSceneSkeleton({ label }: OfficeSceneSkeletonProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={label}
            className="relative isolate aspect-[4/3] min-h-[420px] w-full overflow-hidden rounded-16 bg-[#14226B]/90 shadow-sm sm:aspect-[3/2] sm:min-h-0"
        >
            <Skeleton className="absolute inset-0 rounded-16 bg-white/10" />

            <div aria-hidden className="absolute inset-0">
                <Skeleton className="absolute start-3 top-3 h-20 w-44 rounded-xl bg-white/15 sm:start-5 sm:top-5 sm:w-56" />

                <div className="absolute end-3 top-3 flex flex-col items-end gap-2 sm:end-5 sm:top-5">
                    <Skeleton className="h-14 w-32 rounded-xl bg-white/15" />
                    <Skeleton className="h-5 w-28 rounded-full bg-white/10" />
                </div>

                <div className="absolute inset-x-0 bottom-24 mx-auto flex w-fit items-center gap-2 rounded-2xl border border-white/10 bg-[#101633]/80 p-2 sm:bottom-28 sm:gap-2.5 sm:p-2.5">
                    <Skeleton className="h-16 w-28 rounded-xl bg-white/15 sm:h-20 sm:w-36" />
                    <Skeleton className="hidden h-16 w-28 rounded-xl bg-white/10 sm:block sm:h-20 sm:w-36" />
                </div>

                <div className="absolute inset-x-0 bottom-4 mx-auto flex w-fit items-center gap-1.5 rounded-2xl border border-white/10 bg-[#101633]/85 p-2 sm:bottom-6 sm:gap-2 sm:p-2.5">
                    <Skeleton className="h-9 w-20 rounded-lg bg-white/15 sm:h-10" />
                    {[0, 1, 2, 3, 4].map((item) => (
                        <Skeleton
                            key={item}
                            className="size-9 rounded-lg bg-white/10 sm:size-10"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
