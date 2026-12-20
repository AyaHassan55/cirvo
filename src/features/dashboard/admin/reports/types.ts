export type ReportRange = "daily" | "weekly" | "monthly";

export type ReportTeam = "frontend" | "backend" | "uiux";

export type ReportRole = "mentor" | "student";


export interface ReportRow {
    id: string;
    initials: string;
    name: string;
    team: ReportTeam;
    role: ReportRole;

    sessions: string;

    punctuality: number;

    avgLateness: string;

    connected: string;
    leftEarly: number;
}

export interface HoursBar {

    date: string;
    scheduled: number;
    connected: number;
}

export interface PunctualityPoint {
    date: string;
    value: number;
}
