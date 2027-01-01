import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

export function PlanOverviewSkeleton({ label }: { label: string }) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={label}
            className="flex flex-col gap-4 lg:flex-row lg:items-start"
        >
            <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-3xl border border-[#C3C6CA] bg-white p-5">
                <div aria-hidden className="flex flex-col gap-4">
                    <Skeleton className="h-5 w-40" />
                    {Array.from({ length: 5 }, (_, index) => (
                        <div key={index} className="flex flex-col gap-2 pb-1.5">
                            <div className="flex items-center justify-between gap-3">
                                <Skeleton className="h-4 w-28" />
                                <Skeleton className="h-4 w-20" />
                            </div>
                            <Skeleton className="h-1.5 w-full rounded-full" />
                        </div>
                    ))}
                </div>
            </section>

            <section className="flex min-w-0 flex-1 flex-col gap-3.5 rounded-3xl bg-dashboard-plan-card p-6">
                <div aria-hidden className="flex flex-col gap-3.5">
                    <Skeleton className="h-4 w-24 !bg-white/25" />
                    <Skeleton className="h-7 w-44 !bg-white/25" />
                    <Skeleton className="h-4 w-full !bg-white/20" />
                    <Skeleton className="h-4 w-3/4 !bg-white/20" />
                    <div className="flex flex-wrap gap-2 pt-3">
                        <Skeleton className="h-10 w-[159px] !bg-white/25" />
                        <Skeleton className="h-10 w-[159px] !bg-white/20" />
                    </div>
                </div>
            </section>
        </div>
    );
}

export function InvoiceDetailsSkeleton({ label }: { label: string }) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={label}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
            {Array.from({ length: 8 }, (_, index) => (
                <div key={index} aria-hidden className="flex flex-col gap-2">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-4 w-36 max-w-full" />
                </div>
            ))}
        </div>
    );
}
