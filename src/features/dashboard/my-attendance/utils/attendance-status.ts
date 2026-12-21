import type {
    MyAttendanceDayStatus,
    MyAttendanceStatus,
} from "../types";

export interface AttendanceStatusStyle {
    /** Calendar cell background. */
    cell: string;
    /** Small status dot used by the calendar + legend. */
    dot: string;
    /** Status pill background and text colours. */
    badge: string;
}

/**
 * Status palette sampled from the My Attendance frame (Figma 360:28890).
 * Full class strings keep every utility statically discoverable by Tailwind.
 */
export const ATTENDANCE_STATUS_STYLES: Record<
    MyAttendanceDayStatus,
    AttendanceStatusStyle
> = {
    onTime: {
        cell: "bg-[#D8F0E8]",
        dot: "bg-[#0F7B54]",
        badge: "bg-[#EFF5F3] text-[#0F7B54]",
    },
    late: {
        cell: "bg-[#F9ECD6]",
        dot: "bg-[#B45309]",
        badge: "bg-[#F6F2EF] text-[#B45309]",
    },
    absent: {
        cell: "bg-[#FAE1E5]",
        dot: "bg-[#E0435C]",
        badge: "bg-[#F5F0F0] text-[#C42B2B]",
    },
    excused: {
        cell: "bg-[#F0F1F5]",
        dot: "bg-[#2F8BFF]",
        badge: "bg-[#F0F1F5] text-[#2F8BFF]",
    },
    partial: {
        cell: "bg-[#E3F1FF]",
        dot: "bg-[#2346A8]",
        badge: "bg-[#F0F1F5] text-[#2346A8]",
    },
    none: {
        cell: "bg-[#F2F2F3]",
        dot: "bg-transparent",
        badge: "",
    },
};

/** Legend order exactly as drawn in the design. */
export const ATTENDANCE_LEGEND: MyAttendanceStatus[] = [
    "excused",
    "partial",
    "absent",
    "late",
    "onTime",
];
