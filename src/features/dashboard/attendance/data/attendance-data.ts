import type { AttendanceFilterOption } from "../types";

export const STUDENTS_ATTENDANCE_STATS = {
    present: 5,
    total: 8,
    late: 2,
    absent: 1,
    averageConnected: "3h 12m",
};

export const teamOptions: AttendanceFilterOption[] = [
    { value: "all", labelKey: "filter.allTeams" },
    { value: "frontend", labelKey: "filter.frontend" },
    { value: "backend", labelKey: "filter.backend" },
    { value: "uiux", labelKey: "filter.uiux" },
];

export const roleOptions: AttendanceFilterOption[] = [
    { value: "all", labelKey: "attendance.filters.allRoles" },
    { value: "mentor", labelKey: "attendance.roles.mentor" },
    { value: "student", labelKey: "attendance.roles.student" },
];

export const statusOptions: AttendanceFilterOption[] = [
    { value: "all", labelKey: "attendance.filters.allStatus" },
    { value: "ontime", labelKey: "attendance.statuses.ontime" },
    { value: "late", labelKey: "attendance.statuses.late" },
    { value: "absent", labelKey: "attendance.statuses.absent" },
    { value: "partial", labelKey: "attendance.statuses.partial" },
    { value: "excused", labelKey: "attendance.statuses.excused" },
    { value: "pending", labelKey: "attendance.statuses.pending" },
];
