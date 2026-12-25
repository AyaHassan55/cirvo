
import { ChartNoAxesCombined, Triangle } from "lucide-react";

import { OverviewCard } from "./overview-card";
import { OverviewCardHeader } from "./overview-card-header";
import { ReportsChart } from "./reports-chart";

export interface ReportData {
    day: string;
    value: number;
}

interface ReportsCardProps {
    title: string;
    description: string;
    percentage: string;
    growth: string;
    metric: string;
    chartData: ReportData[];
}

export function ReportsCard({
    title,
    description,
    percentage,
    growth,
    metric,
    chartData,
}: ReportsCardProps) {
    return (
        <OverviewCard>
            <OverviewCardHeader
                icon={ChartNoAxesCombined}
                title={title}
                description={description}
            />

            <div className="mt-3 flex items-end gap-2">
                <span className="text-2xl font-bold text-gray-950 mt-3">
                    {percentage}
                </span>

                <span className="flex items-center text-xs text-success-500">
                    <span><Triangle className="fill-success-500 text-success-500 text-base" size={10} /></span> {growth}
                </span>
            </div>

            <p className="text-base text-text-muted mt-2">
                {metric}
            </p>

            <ReportsChart data={chartData} />
        </OverviewCard>
    );
}
