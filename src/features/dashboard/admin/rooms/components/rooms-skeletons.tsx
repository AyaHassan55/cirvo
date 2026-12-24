import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

export function OfficeCardSkeleton() {
    return (
        <div className="flex min-w-[180px] flex-1 flex-col gap-2 rounded-[14px] border border-dashboard-members-border bg-card p-4">
            <Skeleton className="h-5 w-28 max-w-full" />
            <Skeleton className="h-3.5 w-20 max-w-full" />
        </div>
    );
}

export function WorkspacesListSkeleton({ label }: { label: string }) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={label}
            className="flex flex-col gap-4 rounded-[14px] border border-dashboard-members-border bg-card p-5"
        >
            <div aria-hidden className="flex flex-col gap-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-64 max-w-full" />
            </div>
            <div aria-hidden className="flex flex-wrap gap-3">
                {[0, 1, 2, 3].map((item) => (
                    <OfficeCardSkeleton key={item} />
                ))}
            </div>
        </div>
    );
}

export function WorkspaceMapSkeleton({ className = "" }: { className?: string }) {
    return (
        <Skeleton
            className={`aspect-[16/9] min-h-[220px] w-full max-h-[340px] rounded-[14px] ${className}`.trim()}
        />
    );
}

export function RoomCardSkeleton() {
    return (
        <div className="flex min-h-74 flex-col overflow-hidden rounded-24 border border-dashboard-students-border bg-card pb-4.5">
            <Skeleton className="h-[120px] w-full rounded-none" />
            <div className="flex flex-col gap-3 p-4">
                <Skeleton className="h-5 w-32" />
                <div className="flex flex-wrap items-center gap-2.5">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-4 w-16" />
                    <div className="flex gap-1">
                        <Skeleton className="size-7 rounded-full" />
                        <Skeleton className="size-7 rounded-full" />
                        <Skeleton className="size-7 rounded-full" />
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-10 w-30.75 rounded-[8px]" />
                    <Skeleton className="h-10 w-34.75 rounded-[8px]" />
                </div>
            </div>
        </div>
    );
}

export function RoomsGridSkeleton({ label }: { label?: string }) {
    return (
        <div
            role={label ? "status" : undefined}
            aria-label={label}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
            {[0, 1, 2].map((item) => (
                <RoomCardSkeleton key={item} />
            ))}
        </div>
    );
}

export function OfficeDetailsSkeleton({ label }: { label: string }) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={label}
            className="flex flex-col gap-6"
        >
            <div className="flex flex-col gap-4 rounded-[14px] border border-dashboard-members-border bg-card p-5">
                <div aria-hidden className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-6 w-44 max-w-full" />
                        <Skeleton className="h-4 w-64 max-w-full" />
                    </div>
                    <div className="flex gap-2">
                        <Skeleton className="h-9 w-28 rounded-lg" />
                        <Skeleton className="h-9 w-28 rounded-lg" />
                    </div>
                </div>
                <WorkspaceMapSkeleton />
                <div aria-hidden className="flex gap-4">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-28" />
                </div>
            </div>

            <div className="flex flex-col gap-3">
                <div aria-hidden className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-5 w-28" />
                        <Skeleton className="h-4 w-56 max-w-full" />
                    </div>
                    <Skeleton className="h-10 w-32 rounded-lg" />
                </div>
                <RoomsGridSkeleton />
            </div>
        </div>
    );
}

export function RoomsPageSkeleton({ label }: { label: string }) {
    return (
        <div role="status" aria-live="polite" aria-label={label} className="flex flex-col gap-6">
            <WorkspacesListSkeleton label={label} />
            <OfficeDetailsSkeleton label={label} />
        </div>
    );
}
