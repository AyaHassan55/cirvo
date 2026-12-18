/** Reporting range selected by the segmented control (Figma "Frame 443"). */
export type ReportRange = "daily" | "weekly" | "monthly";

export type ReportTeam = "frontend" | "backend" | "uiux";

export type ReportRole = "mentor" | "student";

/** One row of the "By member" table (Figma node 360:20108). */
export interface ReportRow {
    id: string;
    initials: string;
    name: string;
    team: ReportTeam;
    role: ReportRole;
    /** Pre-formatted "20 / 20" session count. */
    sessions: string;
    /** Punctuality percentage (0–100) — also drives the progress fill. */
    punctuality: number;
    /** Pre-formatted average lateness, e.g. "3 min". */
    avgLateness: string;
    /** Pre-formatted "76h / 80h" connected vs scheduled hours. */
    connected: string;
    leftEarly: number;
}

/** One grouped pair of bars in the scheduled-vs-connected chart (hours). */
export interface HoursBar {
    /** ISO anchor date — the tooltip label is formatted from it per locale. */
    date: string;
    scheduled: number;
    connected: number;
}

/** One point of the punctuality trend line (percent). */
export interface PunctualityPoint {
    /** ISO anchor date — the tooltip label is formatted from it per locale. */
    date: string;
    value: number;
}
