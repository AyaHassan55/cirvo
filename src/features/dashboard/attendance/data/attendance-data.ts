import type {
    AttendanceFilterOption,
    AttendanceRow,
    AttendanceStat,
} from "../types";

/**
 * Typed mock data for the Admin attendance page (Figma: "Today's attendance",
 * node 360:19105). Stands in until the real endpoints exist:
 *   GET /api/dashboard/attendance?date=…&team=…&role=…&status=… -> getAttendanceRows
 *   GET /api/dashboard/attendance/stats?date=…                 -> getAttendanceStats
 *   GET /api/dashboard/attendance/export.csv?date=…            -> getAttendanceCsv
 *
 * Getters are async (no artificial delay) so they can stream behind Suspense
 * exactly like they will once they hit the network.
 */

type AttendanceRowDraft = Omit<AttendanceRow, "connectedRatio">;

/** The 12 members drawn in the Figma table layers, in display order. */
const attendanceRows: AttendanceRowDraft[] = [
    {
        id: "omar-haddad",
        name: "Omar Haddad",
        initials: "OH",
        role: "mentor",
        team: "frontend",
        date: "21/01/2026",
        scheduled: "9:00 AM – 1:00 PM",
        firstJoin: "9:58 AM",
        latenessMin: 0,
        connectedLabel: "3h 40m",
        disconnects: 0,
        status: "ontime",
    },
    {
        id: "sara-nabil",
        name: "Sara Nabil",
        initials: "SN",
        role: "student",
        team: "frontend",
        date: "21/01/2026",
        scheduled: "9:00 AM – 1:00 PM",
        firstJoin: "10:12 AM",
        latenessMin: 2,
        connectedLabel: "3h 11m",
        disconnects: 3,
        status: "late",
    },
    {
        id: "youssef-kamal",
        name: "Youssef Kamal",
        initials: "YK",
        role: "student",
        team: "backend",
        date: "21/01/2026",
        scheduled: "10:00 AM – 2:00 PM",
        firstJoin: "10:25 AM",
        latenessMin: 0,
        connectedLabel: "3h 26m",
        disconnects: 2,
        status: "ontime",
    },
    {
        id: "laila-mansour",
        name: "Laila Mansour",
        initials: "LM",
        role: "mentor",
        team: "uiux",
        date: "21/01/2026",
        scheduled: "10:00 AM – 2:00 PM",
        firstJoin: "12:55 PM",
        latenessMin: 0,
        connectedLabel: "2h 30m",
        disconnects: 4,
        status: "pending",
    },
    {
        id: "karim-saeed",
        name: "Karim Saeed",
        initials: "KS",
        role: "student",
        team: "backend",
        date: "21/01/2026",
        scheduled: "10:00 AM – 2:00 PM",
        firstJoin: "1:15 PM",
        latenessMin: 15,
        connectedLabel: "2h 37m",
        disconnects: 0,
        status: "late",
    },
    {
        id: "nour-hassan",
        name: "Nour Hassan",
        initials: "NH",
        role: "student",
        team: "uiux",
        date: "21/01/2026",
        scheduled: "1:00 PM – 5:00 PM",
        firstJoin: null,
        latenessMin: 0,
        connectedLabel: "3h 5m",
        disconnects: 3,
        status: "ontime",
    },
    {
        id: "hany-fathy",
        name: "Hany Fathy",
        initials: "HF",
        role: "mentor",
        team: "backend",
        date: "21/01/2026",
        scheduled: "1:00 PM – 5:00 PM",
        firstJoin: "2:06 PM",
        latenessMin: 5,
        connectedLabel: "2h 33m",
        disconnects: 2,
        status: "late",
    },
    {
        id: "mariam-tarek",
        name: "Mariam Tarek",
        initials: "MT",
        role: "student",
        team: "frontend",
        date: "21/01/2026",
        scheduled: "2:00 PM – 6:00 PM",
        firstJoin: "6:07 PM",
        latenessMin: 0,
        connectedLabel: null,
        disconnects: 0,
        status: "excused",
    },
    {
        id: "ahmed-samir",
        name: "Ahmed Samir",
        initials: "AS",
        role: "student",
        team: "backend",
        date: "21/01/2026",
        scheduled: "2:00 PM – 6:00 PM",
        firstJoin: "6:15 PM",
        latenessMin: 0,
        connectedLabel: "2h 44m",
        disconnects: 0,
        status: "ontime",
    },
    {
        id: "farida-aly",
        name: "Farida Aly",
        initials: "FA",
        role: "student",
        team: "uiux",
        date: "21/01/2026",
        scheduled: "6:00 PM – 10:00 PM",
        firstJoin: null,
        latenessMin: 0,
        connectedLabel: "3h 37m",
        disconnects: 3,
        status: "ontime",
    },
    {
        id: "ziad-morsi",
        name: "Ziad Morsi",
        initials: "ZM",
        role: "student",
        team: "frontend",
        date: "21/01/2026",
        scheduled: "6:00 PM – 10:00 PM",
        firstJoin: "5:55 PM",
        latenessMin: 5,
        connectedLabel: "3h 5m",
        disconnects: 2,
        status: "late",
    },
    {
        id: "dina-fouad",
        name: "Dina Fouad",
        initials: "DF",
        role: "student",
        team: "uiux",
        date: "21/01/2026",
        scheduled: "6:00 PM – 10:00 PM",
        firstJoin: "7:10 PM",
        latenessMin: 60,
        connectedLabel: "1h 35m",
        disconnects: 0,
        status: "absent",
    },
];

/**
 * Figma draws the same 110/120 fill on every row — a static design placeholder
 * (even the "—" row shows it). Kept data-driven so a live
 * `connected_min / session_min` ratio can replace it without touching the UI.
 */
const DESIGN_CONNECTED_RATIO = 110 / 120;

/** The six designed stat cards (values cover all 14 members of the day). */
const attendanceStats: AttendanceStat[] = [
    { id: "onTime", labelKey: "attendance.stats.onTime", count: 6, color: "#0f7b54", background: "#eff5f3" },
    { id: "late", labelKey: "attendance.stats.late", count: 4, color: "#b45309", background: "#f6f2ef" },
    { id: "absent", labelKey: "attendance.stats.absent", count: 1, color: "#c42b2b", background: "#f5f0f0" },
    { id: "partial", labelKey: "attendance.stats.partial", count: 1, color: "#2346a8", background: "#f0f1f5" },
    { id: "excused", labelKey: "attendance.stats.excused", count: 1, color: "#2346a8", background: "#f0f1f5" },
    { id: "pending", labelKey: "attendance.stats.pending", count: 1, color: "#b45309", background: "#f6f2ef" },
];

/** Filter options — values are derived from the mock rows only. */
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
export const STUDENTS_ATTENDANCE_STATS = {
    present: 5,
    total: 8,
    late: 2,
    absent: 1,
    averageConnected: "3h 12m",
};
/**
 * The designed CSV export payload (Figma node 360:19469): header + all 14
 * members of the day — the two members missing from the table are included
 * here, exactly as drawn. Line endings are CRLF as designed.
 */
const attendanceCsv = [
    "member,team,scheduled_start,first_join,counted_lateness_min,connected_min,disconnects,status",
    "Omar Haddad,Frontend,9:00 AM,8:55 AM,0,220,0,ontime",
    "Sara Nabil,Frontend,9:00 AM,9:12 AM,2,191,3,late",
    "Youssef Kamal,Backend,10:00 AM,9:58 AM,0,206,2,ontime",
    "Laila Mansour,UI/UX,10:00 AM,10:12 AM,0,150,4,pending",
    "Karim Saeed,Backend,10:00 AM,10:25 AM,15,157,0,late",
    "Nour Hassan,UI/UX,1:00 PM,12:55 PM,0,185,3,ontime",
    "Hany Fathy,Backend,1:00 PM,1:15 PM,5,153,2,late",
    "Mariam Tarek,Frontend,2:00 PM,,0,0,0,excused",
    "Ahmed Samir,Backend,2:00 PM,2:06 PM,0,164,0,ontime",
    "Farida Aly,UI/UX,6:00 PM,6:07 PM,0,217,3,ontime",
    "Ziad Morsi,Frontend,6:00 PM,6:15 PM,5,185,2,late",
    "Salma Reda,Frontend,6:00 PM,,0,0,0,absent",
    "Tamer Gad,Backend,6:00 PM,5:55 PM,0,196,0,ontime",
    "Dina Fouad,UI/UX,6:00 PM,7:10 PM,60,95,3,partial",
].join("\r\n");

export async function getAttendanceRows(): Promise<AttendanceRow[]> {
    return attendanceRows.map((row) => ({ ...row, connectedRatio: DESIGN_CONNECTED_RATIO }));
}

export async function getAttendanceStats(): Promise<AttendanceStat[]> {
    return attendanceStats;
}

export async function getAttendanceCsv(): Promise<string> {
    return attendanceCsv;
}
