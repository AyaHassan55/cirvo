
import { CalendarDays, CircleCheck } from "lucide-react";

import { OverviewCard } from "./overview-card";
import { OverviewCardHeader } from "./overview-card-header";

export interface AttendanceEvent {
    label: string;
    time: string;
    status: "success" | "warning" | 'info';
}

interface AttendanceCardProps {
    title: string;
    description: string;
    events: AttendanceEvent[];
    onTime: string;
}

const statusColors = {
    success: "bg-success-500",
    warning: "bg-error-500",
    info: "bg-primary-500",
};

export function AttendanceCard({
    title,
    description,
    events,
    onTime,
}: AttendanceCardProps) {
    return (
        <OverviewCard className="h-full min-h-[400px] rounded-[20px] p-6">
            <OverviewCardHeader
                icon={CalendarDays}
                title={title}
                description={description}
            />

            {/* Timeline */}
            <div className="relative mt-4">
                {/* Vertical line */}
                <div className="absolute bottom-3 left-[3px] top-2 w-[2px] bg-[#DDE2E8]" />

                <div className="space-y-4">
                    {events.map((event, index) => (
                        <div
                            key={`${event.label}-${index}`}
                            className="relative flex items-start gap-3 pl-4"
                        >
                            {/* Timeline dot */}
                            <span
                                className={`absolute left-0 top-[7px] z-10 size-[7px] rounded-full ring-2 ring-white ${statusColors[event.status]
                                    }`}
                            />

                            {/* Event label */}
                            <span className="min-w-0 flex-1 text-sm leading-5 text-[#252A35]">
                                {event.label}
                            </span>

                            {/* Time */}
                            <span className="shrink-0 pt-0.5 text-xs text-[#778197]">
                                {event.time}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* On Time Badge */}
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EFF6F2] px-3 py-1.5 text-xs font-medium text-[#16845F]">
                <CircleCheck size={13} strokeWidth={2} />
                {onTime}
            </div>
        </OverviewCard>
    );
}
