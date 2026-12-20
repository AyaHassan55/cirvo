
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ActivityBadge, ActivityItem } from "../types/audit-log.types";


interface ActivityTimelineProps {
    items: ActivityItem[];
    className?: string;
}

const badgeStyles: Record<
    NonNullable<ActivityBadge["variant"]>,
    string
> = {
    success: "bg-[#EAF5F1] text-[#47977B] border-transparent",
    danger: "bg-[#FCEEEE] text-[#D96B6B] border-transparent",
    info: "bg-[#EDF4FF] text-[#4389D8] border-transparent",
    warning: "bg-[#FFF5E8] text-[#C58A35] border-transparent",
};

export function ActivityTimeline({
    items,
    className,
}: ActivityTimelineProps) {
    return (
        <Card
            className={`w-full rounded-2xl border border-[#D9DDE2] bg-white shadow-none ${className ?? ""}`}
        >
            <CardContent className="p-4">
                <div className="relative space-y-4 pl-7">

                    {/* Vertical Timeline Line */}
                    <div className="absolute bottom-1 left-[4px] top-1 w-[2px] bg-[#D6E8F0]" />

                    {items.map((item) => (
                        <div
                            key={item.id}
                            className="relative"
                        >
                            {/* Timeline Dot */}
                            <span className="absolute -left-7 top-[5px] z-10 size-[10px] rounded-full border-2 border-[#4395F5] bg-white" />

                            {/* Activity Content */}
                            <div className="flex flex-col gap-1">

                                {/* Title */}
                                <h3 className="text-[13px] font-medium leading-[18px] text-[#202124]">
                                    {item.title}
                                </h3>

                                {/* Time */}
                                <p className="text-[11px] leading-4 text-[#9299A3]">
                                    {item.time}
                                </p>

                                {/* Description */}
                                {item.description && (
                                    <p className="text-[11px] leading-4 text-[#9299A3]">
                                        {item.description}
                                    </p>
                                )}

                                {/* Badges */}
                                {item.badges && item.badges.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                        {item.badges.map((badge, index) => (
                                            <Badge
                                                key={`${item.id}-${index}`}
                                                variant="outline"
                                                className={`h-[19px] rounded-md px-1.5 text-[10px] font-medium leading-none ${badgeStyles[badge.variant ?? "info"]
                                                    }`}
                                            >
                                                {badge.label}
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
