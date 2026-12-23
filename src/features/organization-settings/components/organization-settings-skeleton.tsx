import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

interface OrganizationSettingsSkeletonProps {
    label: string;
}

/**
 * Loading placeholder that mirrors the Preferences header and two-card
 * layout to avoid layout shift while the query loads.
 */
export function OrganizationSettingsSkeleton({
    label,
}: OrganizationSettingsSkeletonProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={label}
            className="flex flex-col gap-6"
        >
            <span className="sr-only">{label}</span>

            <div
                aria-hidden
                className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
                <div className="flex flex-col gap-3">
                    <Skeleton className="h-9 w-40 max-w-full" />
                    <Skeleton className="h-5 w-96 max-w-full" />
                </div>
                <Skeleton className="h-10 w-35 rounded-lg" />
            </div>

            <div
                aria-hidden
                className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2"
            >
                <div className="flex flex-col gap-3.5 rounded-[14px] border border-gray-200 bg-white p-5">
                    <Skeleton className="h-5 w-40 max-w-full" />

                    <div className="grid grid-cols-1 gap-x-3 gap-y-3.5 sm:grid-cols-2">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div
                                key={index}
                                className="flex flex-col gap-1.5"
                            >
                                <Skeleton className="h-5 w-28 max-w-full" />
                                <Skeleton className="h-12 w-full rounded-[12px]" />
                            </div>
                        ))}
                    </div>

                    {Array.from({ length: 3 }).map((_, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between gap-3.5 border-t border-dashboard-members-border py-3"
                        >
                            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                <Skeleton className="h-4 w-40 max-w-full" />
                                <Skeleton className="h-3.5 w-56 max-w-full" />
                            </div>
                            <Skeleton className="h-5 w-9 shrink-0 rounded-full" />
                        </div>
                    ))}
                </div>

                <div className="flex flex-col gap-3.5 rounded-[14px] border border-gray-200 bg-white p-5">
                    <Skeleton className="h-5 w-44 max-w-full" />

                    {Array.from({ length: 3 }).map((_, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between gap-3.5 border-t border-dashboard-members-border py-3"
                        >
                            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                <Skeleton className="h-4 w-40 max-w-full" />
                                <Skeleton className="h-3.5 w-56 max-w-full" />
                            </div>
                            <Skeleton className="h-5 w-9 shrink-0 rounded-full" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
