
import { CalendarDays } from "lucide-react";

import { OverviewCard } from "./overview-card";
import { OverviewCardHeader } from "./overview-card-header";

interface SchedulesCardProps {
    title: string;
    description: string;
    days: string[];
}

const scheduleBars = [
    { height: 50, color: "bg-[#8062FF]" },
    { height: 50, color: "bg-[#8062FF]" },
    { height: 29, color: "bg-[#3189F5]" },
    { height: 59, color: "bg-[#263FA8]" },
    { height: 59, color: "bg-[#263FA8]" },
    { height: 20, color: "bg-[#1686A0]" },
    { height: 0, color: "bg-transparent" },
];

export function SchedulesCard({
    title,
    description,
    days,
}: SchedulesCardProps) {
    return (
        <OverviewCard className="h-full min-h-[350px] rounded-[20px] p-6">
            <OverviewCardHeader
                icon={CalendarDays}
                title={title}
                description={description}
                color="green"
            />

            {/* Schedule Chart */}
            <div className="mt-11">
                <div className="flex h-[118px] items-end justify-between">
                    {scheduleBars.map((bar, index) => (
                        <div
                            key={index}
                            className="flex flex-1 justify-center"
                        >
                            <span
                                className={`w-[30px] max-w-[80%] rounded-[9px] ${bar.color}`}
                                style={{ height: `${bar.height}px` }}
                            />
                        </div>
                    ))}
                </div>

                {/* Days */}
                <div className="mt-3 flex justify-between">
                    {days.slice(0, 7).map((day, index) => (
                        <span
                            key={`${day}-${index}`}
                            className="flex-1 text-center text-sm font-medium text-[#171717]"
                        >
                            {day}
                        </span>
                    ))}
                </div>
            </div>
        </OverviewCard>
    );
}
