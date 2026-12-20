import type {
    KpiCard,
    StudentFilter,
    StudentPanelData,
    StudentRow,
} from "../types";

export const STUDENT_FILTERS: readonly StudentFilter[] = [
    "all",
    "frontend",
    "backend",
    "uiux",
];

/**
 * Admin · Students table rows (Figma 360:18155). Names and phone numbers are
 * sample data; labels (team, status) are translated by the components.
 */
export const STUDENTS: readonly StudentRow[] = [
    {
        id: "sara-nabil",
        initials: "SN",
        name: "Sara Nabil",
        mobile: "+20 10 1731 2397",
        team: "frontend",
        mentor: "Omar Haddad",
        attendancePct: 92,
        lateCount: 1,
        status: "ontime",
    },
    {
        id: "youssef-kamal",
        initials: "YK",
        name: "Youssef Kamal",
        mobile: "+20 10 2462 2794",
        team: "backend",
        mentor: "Hany Fathy",
        attendancePct: 84,
        lateCount: 3,
        status: "ontime",
    },
    {
        id: "karim-saeed",
        initials: "KS",
        name: "Karim Saeed",
        mobile: "+20 10 3924 3588",
        team: "backend",
        mentor: "Hany Fathy",
        attendancePct: 78,
        lateCount: 5,
        status: "absent",
    },
    {
        id: "nour-hassan",
        initials: "NH",
        name: "Nour Hassan",
        mobile: "+20 10 4655 3985",
        team: "uiux",
        mentor: "Layla Mansour",
        attendancePct: 81,
        lateCount: 4,
        status: "late",
    },
    {
        id: "mariam-tarek",
        initials: "MT",
        name: "Mariam Tarek",
        mobile: "+20 10 6117 4779",
        team: "frontend",
        mentor: "Omar Haddad",
        attendancePct: 93,
        lateCount: 1,
        status: "info",
    },
    {
        id: "ahmed-samir",
        initials: "AS",
        name: "Ahmed Samir",
        mobile: "+20 10 6848 5176",
        team: "backend",
        mentor: "Hany Fathy",
        attendancePct: 86,
        lateCount: 2,
        status: "ontime",
    },
    {
        id: "farida-ali",
        initials: "FA",
        name: "Farida Ali",
        mobile: "+20 10 7579 5573",
        team: "uiux",
        mentor: "Layla Mansour",
        attendancePct: 79,
        lateCount: 3,
        status: "absent",
    },
    {
        id: "ziad-morsy",
        initials: "ZM",
        name: "Ziad Morsy",
        mobile: "+20 10 8310 5970",
        team: "frontend",
        mentor: "Omar Haddad",
        attendancePct: 74,
        lateCount: 6,
        status: "absent",
    },
    {
        id: "salma-reda",
        initials: "SR",
        name: "Salma Reda",
        mobile: "+20 10 41 6367",
        team: "frontend",
        mentor: "Omar Haddad",
        attendancePct: 88,
        lateCount: 2,
        status: "ontime",
    },
];

export const KPIS: readonly KpiCard[] = [
    {
        id: "total",
        labelKey: "kpi.total",
        value: "32",
        noteKey: "kpi.totalNote",
        noteTone: "muted",
        variant: "dark",
    },
    {
        id: "avgAttendance",
        labelKey: "kpi.avgAttendance",
        value: "88%",
        noteKey: "kpi.avgAttendanceNote",
        noteTone: "success",
        variant: "light",
    },
    {
        id: "belowMinimum",
        labelKey: "kpi.belowMinimum",
        value: "4",
        noteKey: "kpi.belowMinimumNote",
        noteTone: "success",
        variant: "light",
    },
    {
        id: "lateArrivals",
        labelKey: "kpi.lateArrivals",
        value: "11",
        noteKey: "kpi.lateArrivalsNote",
        noteTone: "success",
        variant: "light",
    },
];

export const PANEL_DATA: StudentPanelData = {
    id: "sara-nabil",
    name: "Sara Nabil",
    initials: "SN",
    team: "frontend",
    status: "ontime",
    mentor: "Omar Haddad",
    mobile: "+20 10 1731 2397",
    joined: "Sep 12, 2026",
    lastSeen: "Today, 5:58 PM",
    attendancePct: 92,
    connectedHours: 71,
    lateCount: 1,
    weeks: [
        ["ontime", "ontime", "late", "ontime", "ontime"],
        ["ontime", "ontime", "ontime", "ontime", "ontime"],
        ["ontime", "ontime", "ontime", "absent", "ontime"],
        ["empty", "late", "ontime", "ontime", "ontime"],
    ],
};

export function filterStudents(
    rows: readonly StudentRow[],
    filter: StudentFilter,
): StudentRow[] {
    if (filter === "all") return [...rows];
    return rows.filter((row) => row.team === filter);
}
