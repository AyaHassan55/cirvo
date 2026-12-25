import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

/**
 * Suspense fallbacks for the Admin overview sections. Each mirrors the real
 * section's layout so the page doesn't jump when data streams in.
 */

export function TopSkeleton() {
    return (
        <div aria-hidden className="flex flex-col gap-6 font-inter">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-3">
                    <Skeleton className="h-[38px] w-[320px] max-w-full" />
                    <Skeleton className="h-[22px] w-[440px] max-w-full" />
                </div>
                <Skeleton className="h-12 w-[380px] max-w-full" />
            </div>
            <div className="grid gap-6 md:grid-cols-3">
                <Skeleton className="h-[176px] rounded-[18px] md:col-span-2" />
                <Skeleton className="h-[176px] rounded-[24px]" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                <Skeleton className="h-[176px] rounded-[24px]" />
                <Skeleton className="h-[176px] rounded-[24px]" />
                <Skeleton className="h-[176px] rounded-[24px]" />
            </div>
        </div>
    );
}

export function AttendanceSkeleton() {
    return (
        <div
            aria-hidden
            className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-card p-6 font-inter"
        >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-1">
                    <Skeleton className="h-6 w-[220px]" />
                    <Skeleton className="h-5 w-[180px]" />
                </div>
                <Skeleton className="h-12 w-[320px] max-w-full" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <Skeleton className="h-[118px]" />
                <Skeleton className="h-[118px]" />
            </div>
            <Skeleton className="h-4 w-[180px]" />
        </div>
    );
}

export function PunctualitySkeleton() {
    return (
        <div
            aria-hidden
            className="flex h-full flex-col gap-6 rounded-[24px] border border-gray-200 bg-card px-4 py-6 font-inter"
        >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Skeleton className="h-6 w-[220px]" />
                <div className="flex gap-4">
                    <Skeleton className="h-5 w-[90px]" />
                    <Skeleton className="h-5 w-[70px]" />
                    <Skeleton className="h-5 w-[80px]" />
                </div>
            </div>
            <Skeleton className="h-[220px] w-full rounded-lg" />
        </div>
    );
}

export function ReviewSkeleton() {
    return (
        <div
            aria-hidden
            className="flex h-full flex-col gap-6 rounded-[24px] border border-gray-200 bg-card px-4 py-6 font-inter"
        >
            <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-[180px]" />
                <Skeleton className="h-4 w-[56px]" />
            </div>
            <div className="flex flex-col gap-6">
                {[0, 1, 2, 3].map((index) => (
                    <div key={index} className="flex items-start gap-3">
                        <Skeleton className="h-[38px] w-[38px] shrink-0 rounded-full" />
                        <div className="flex flex-1 flex-col gap-1.5">
                            <Skeleton className="h-5 w-[110px] rounded-full" />
                            <Skeleton className="h-[22px] w-[150px]" />
                            <Skeleton className="h-4 w-[200px] max-w-full" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function LiveSkeleton() {
    return (
        <div
            aria-hidden
            className="flex h-full flex-col gap-6 rounded-[24px] border border-gray-200 bg-card px-4 py-6 font-inter"
        >
            <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-[200px]" />
                <Skeleton className="h-4 w-[72px]" />
            </div>
            <div className="flex flex-col gap-6">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                    <div key={index} className="flex h-[42px] items-center gap-3">
                        <Skeleton className="h-[38px] w-[38px] shrink-0 rounded-full" />
                        <div className="flex flex-1 flex-col gap-1.5">
                            <Skeleton className="h-[22px] w-[140px]" />
                            <Skeleton className="h-4 w-[90px]" />
                        </div>
                        <Skeleton className="h-[14px] w-[14px] rounded-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export function TeamsSkeleton() {
    return (
        <div
            aria-hidden
            className="flex h-full flex-col gap-6 rounded-[24px] border border-gray-200 bg-card px-4 py-6 font-inter"
        >
            <div className="flex flex-col gap-1">
                <Skeleton className="h-6 w-[200px]" />
                <Skeleton className="h-4 w-[72px]" />
            </div>
            <div className="flex flex-col gap-6">
                {[0, 1, 2].map((index) => (
                    <div key={index} className="flex flex-col gap-2">
                        <div className="flex items-baseline justify-between">
                            <Skeleton className="h-5 w-[90px]" />
                            <Skeleton className="h-5 w-[110px]" />
                        </div>
                        <Skeleton className="h-1.5 w-full rounded-full" />
                    </div>
                ))}
            </div>
            <Skeleton className="mt-auto h-[76px] w-full rounded-[24px]" />
        </div>
    );
}
