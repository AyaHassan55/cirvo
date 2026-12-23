import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

interface SchedulesSkeletonProps {
    label: string;
    includePageHeader?: boolean;
    includeControls?: boolean;
}

const WEEK_ROWS = Array.from({ length: 13 }, (_, index) => index);
const WEEK_DAYS = Array.from({ length: 7 }, (_, index) => index);

export function SchedulesSkeleton({
    label,
    includePageHeader = false,
    includeControls = false,
}: SchedulesSkeletonProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={label}
            className="flex flex-col gap-6"
        >
            <div aria-hidden className="flex flex-col gap-6">
                {includePageHeader ? (
                    <div className="flex flex-col gap-3">
                        <Skeleton className="h-9 w-40 max-w-full" />
                        <Skeleton className="h-5 w-96 max-w-full" />
                    </div>
                ) : null}

                {includeControls ? (
                    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                        <Skeleton className="h-12 w-full max-w-[417px]" />
                        <Skeleton className="h-10 min-w-[180px] flex-1 sm:max-w-[260px]" />
                        <Skeleton className="h-10 w-32" />
                        <Skeleton className="h-10 w-32" />
                        <Skeleton className="h-10 w-36 rounded-lg" />
                    </div>
                ) : null}

                <div className="overflow-x-auto">
                    <div className="min-w-[760px] rounded-[14px] bg-card">
                        <div className="grid grid-cols-[63px_repeat(7,minmax(0,1fr))]">
                            <div aria-hidden />
                            {WEEK_DAYS.map((day) => (
                                <div
                                    key={day}
                                    className="flex h-11 items-center justify-center border-s border-gray-200"
                                >
                                    <Skeleton className="h-4 w-14" />
                                </div>
                            ))}
                        </div>

                        <div className="relative grid h-[624px] grid-cols-[63px_repeat(7,minmax(0,1fr))]">
                            <div className="flex flex-col justify-between py-1 pe-1">
                                {WEEK_ROWS.map((row) => (
                                    <Skeleton
                                        key={row}
                                        className="h-3 w-7 rounded-sm"
                                    />
                                ))}
                            </div>
                            {WEEK_DAYS.map((day) => (
                                <div
                                    key={day}
                                    className="relative border-s border-gray-200"
                                >
                                    <div className="pointer-events-none absolute inset-0 grid grid-rows-[repeat(13,minmax(0,1fr))]">
                                        {WEEK_ROWS.map((row) => (
                                            <div
                                                key={row}
                                                className="border-t border-gray-200"
                                            />
                                        ))}
                                    </div>
                                    {day % 3 === 0 ? (
                                        <Skeleton className="absolute start-2 top-16 h-16 w-[72%] rounded-[9px]" />
                                    ) : day % 3 === 1 ? (
                                        <Skeleton className="absolute start-2 top-56 h-20 w-[72%] rounded-[9px]" />
                                    ) : null}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid gap-3">
                    {[0, 1].map((row) => (
                        <div
                            key={row}
                            className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-gray-200 bg-card p-4"
                        >
                            <div className="grid gap-2">
                                <Skeleton className="h-5 w-44 max-w-full" />
                                <Skeleton className="h-4 w-56 max-w-full" />
                            </div>
                            <div className="flex gap-2">
                                <Skeleton className="h-10 w-20 rounded-lg" />
                                <Skeleton className="h-10 w-20 rounded-lg" />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-gray-200 pt-3">
                    <Skeleton className="h-4 w-44 max-w-full" />
                    <Skeleton className="h-8 w-40 rounded-lg" />
                </div>

                <section className="overflow-hidden rounded-[14px] border border-gray-200 bg-card">
                    <header className="flex flex-col gap-4 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                        <div className="grid gap-2">
                            <Skeleton className="h-5 w-40 max-w-full" />
                            <Skeleton className="h-4 w-64 max-w-full" />
                        </div>
                        <Skeleton className="h-10 w-full max-w-[280px] rounded-lg" />
                    </header>
                    <div className="grid gap-4 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <Skeleton className="h-4 w-64 max-w-full" />
                            <Skeleton className="h-10 w-36 rounded-lg" />
                        </div>
                        <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(12rem,1fr)_auto_auto]">
                            {[0, 1, 2].map((field) => (
                                <div key={field} className="grid gap-1.5">
                                    <Skeleton className="h-4 w-16" />
                                    <Skeleton className="h-10 w-full rounded-lg" />
                                </div>
                            ))}
                            <Skeleton className="h-10 w-24 rounded-lg" />
                            <Skeleton className="h-10 w-20 rounded-lg" />
                        </div>
                        <div className="grid gap-3">
                            {[0, 1].map((row) => (
                                <Skeleton
                                    key={row}
                                    className="h-16 w-full rounded-lg"
                                />
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
