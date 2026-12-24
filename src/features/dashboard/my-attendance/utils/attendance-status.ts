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
        cell: "bg-[#D8F0E8] dark:bg-[#123A2E]",
        dot: "bg-[#0F7B54] dark:bg-[#34D399]",
        badge: "bg-[#EFF5F3] text-[#0F7B54] dark:bg-[#173A2E] dark:text-[#34D399]",
    },
    late: {
        cell: "bg-[#F9ECD6] dark:bg-[#3A2A12]",
        dot: "bg-[#B45309] dark:bg-[#F2A93B]",
        badge: "bg-[#F6F2EF] text-[#B45309] dark:bg-[#3A2A12] dark:text-[#F2A93B]",
    },
    absent: {
        cell: "bg-[#FAE1E5] dark:bg-[#3A1D22]",
        dot: "bg-[#E0435C] dark:bg-[#F87171]",
        badge: "bg-[#F5F0F0] text-[#C42B2B] dark:bg-[#3A1D22] dark:text-[#F87171]",
    },
    excused: {
        cell: "bg-[#F0F1F5] dark:bg-[#1A2233]",
        dot: "bg-[#2F8BFF] dark:bg-[#4D9BFF]",
        badge: "bg-[#F0F1F5] text-[#2F8BFF] dark:bg-[#1E2941] dark:text-[#4D9BFF]",
    },
    partial: {
        cell: "bg-[#E3F1FF] dark:bg-[#1E2450]",
        dot: "bg-[#2346A8] dark:bg-[#8FB4FF]",
        badge: "bg-[#F0F1F5] text-[#2346A8] dark:bg-[#1E2941] dark:text-[#8FB4FF]",
    },
    none: {
        cell: "bg-[#F2F2F3] dark:bg-[#1A2233]",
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
