import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import type { MyAttendanceStatus } from "../types";
import { ATTENDANCE_STATUS_STYLES } from "../utils/attendance-status";

interface AttendanceStatusBadgeProps {
    status: MyAttendanceStatus;
    label: string;
    className?: string;
}

/** Status pill matching the Figma colours for each attendance state. */
export function AttendanceStatusBadge({
    status,
    label,
    className,
}: AttendanceStatusBadgeProps) {
    const styles = ATTENDANCE_STATUS_STYLES[status];

    return (
        <Badge
            variant="outline"
            className={cn(
                "h-auto shrink-0 gap-1.5 rounded-full border-transparent px-2.5 py-1 text-[12px] leading-4 font-medium",
                styles.badge,
                className,
            )}
        >
            <span
                aria-hidden
                className={cn("size-1.5 shrink-0 rounded-full", styles.dot)}
            />
            {label}
        </Badge>
    );
}
