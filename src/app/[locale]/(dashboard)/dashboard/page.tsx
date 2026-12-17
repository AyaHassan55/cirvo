import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { AttendanceSection } from "@/features/dashboard/admin/components/overview/attendance-section";
import { LiveSection } from "@/features/dashboard/admin/components/overview/live-section";
import { OverviewTop } from "@/features/dashboard/admin/components/overview/overview-top";
import {
    AttendanceSkeleton,
    LiveSkeleton,
    PunctualitySkeleton,
    ReviewSkeleton,
    TeamsSkeleton,
    TopSkeleton,
} from "@/features/dashboard/admin/components/overview/overview-skeletons";
import { PunctualitySection } from "@/features/dashboard/admin/components/overview/punctuality-section";
import { ReviewSection } from "@/features/dashboard/admin/components/overview/review-section";
import { TeamsSection } from "@/features/dashboard/admin/components/overview/teams-section";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("dashboard");
    return { title: t("meta.title") };
}

export default function DashboardOverviewPage() {
    return (
        <>
            <Suspense fallback={<TopSkeleton />}>
                <OverviewTop />
            </Suspense>

            <Suspense fallback={<AttendanceSkeleton />}>
                <AttendanceSection />
            </Suspense>

          
            <div className="grid gap-6 xl:grid-cols-3">
                <div className="min-w-0 xl:col-span-2">
                    <Suspense fallback={<PunctualitySkeleton />}>
                        <PunctualitySection />
                    </Suspense>
                </div>
                <div className="min-w-0">
                    <Suspense fallback={<ReviewSkeleton />}>
                        <ReviewSection />
                    </Suspense>
                </div>
            </div>

          
            <div className="grid gap-6 xl:grid-cols-3">
                <div className="min-w-0 xl:col-span-2">
                    <Suspense fallback={<LiveSkeleton />}>
                        <LiveSection />
                    </Suspense>
                </div>
                <div className="min-w-0">
                    <Suspense fallback={<TeamsSkeleton />}>
                        <TeamsSection />
                    </Suspense>
                </div>
            </div>
        </>
    );
}
