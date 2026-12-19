export type StudentTeam = "frontend" | "backend" | "uiux";

export type StudentStatus = "ontime" | "late" | "absent" | "info";

export type StudentFilter = "all" | StudentTeam;

export interface StudentRow {
    id: string;
    initials: string;
    name: string;
    mobile: string;
    team: StudentTeam;
    mentor: string;
    attendancePct: number;
    lateCount: number;
    status: StudentStatus;
}

export interface StudentPanelData {
    id: string;
    name: string;
    initials: string;
    team: StudentTeam;
    status: StudentStatus;
    mentor: string;
    mobile: string;
    joined: string;
    lastSeen: string;
    attendancePct: number;
    connectedHours: number;
    lateCount: number;
    /** 4 weeks × 5 days grid: "ontime" | "late" | "absent" | "empty" */
    weeks: ("ontime" | "late" | "absent" | "empty")[][];
}

export interface KpiCard {
    id: string;
    labelKey: string;
    value: string;
    noteKey: string;
    noteTone: "success" | "danger" | "muted";
    variant: "dark" | "light";
}
