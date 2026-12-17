
import { AnimatedCard } from "./animated-card";
import {
    VirtualOfficeCard,
    type VirtualOfficeContent,
} from "./virtual-office-card";
import {
    AttendanceCard,
    type AttendanceEvent,
} from "./attendance-card";
import {
    ReportsCard,
    type ReportData,
} from "./reports-card";
import { SchedulesCard } from "./schedules-card";
import { RecordingsCard, type RecordingItem } from "./recordings-card";
import { AccessLinksCard } from "./access-links-card";

interface OverviewDashboardProps {
    office: VirtualOfficeContent;
    attendance: {
        title: string;
        description: string;
        events: AttendanceEvent[];
        onTime: string;
    };
    reports: {
        title: string;
        description: string;
        percentage: string;
        growth: string;
        metric: string;
        chartData: ReportData[];
    };
    schedules: {
        title: string;
        description: string;
        days: string[];
    };
    recordings: {
        title: string;
        description: string;
        items: RecordingItem[];
    };
    accessLinks: {
        title: string;
        description: string;
        items: { name: string; detail: string }[];
    };
}

export function OverviewDashboard({
    office,
    attendance,
    reports,
    schedules,
    recordings,
    accessLinks,
}: OverviewDashboardProps) {
    return (
        <div
            dir="ltr"
            className="grid grid-cols-1 gap-4 sm:grid-cols-12"
        >
            <AnimatedCard
                delay={0}
                className="sm:col-span-8 sm:row-span-2"
            >
                <VirtualOfficeCard content={office} />
            </AnimatedCard>

            <div className="grid grid-cols-1 gap-2 sm:col-span-4 sm:row-span-2">
                <AnimatedCard delay={0.08}>
                    <AttendanceCard {...attendance} />
                </AnimatedCard>

                <AnimatedCard delay={0.16}>
                    <ReportsCard {...reports} />
                </AnimatedCard>
            </div>

            <AnimatedCard delay={0.24} className="sm:col-span-4">
                <SchedulesCard {...schedules} />
            </AnimatedCard>

            <AnimatedCard delay={0.32} className="sm:col-span-4">
                <RecordingsCard {...recordings} />
            </AnimatedCard>

            <AnimatedCard delay={0.4} className="sm:col-span-4">
                <AccessLinksCard {...accessLinks} />
            </AnimatedCard>
        </div>
    );
}
