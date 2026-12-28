
export type TeamId = "all" | "frontend" | "backend" | "uiux";

export interface TeamOption {
    id: TeamId;
    labelKey: string;
}

export interface TeamStats {
    present: number;
    expected: number;
    onTime: number;
    onTimeDeltaPct: number;
    late: number;
    lateDelta: number;
    absent: number;
    pending: number;
}

export interface OverviewTopData {

    userName: string;
    greetingDate: Date;
    teams: TeamOption[];
    statsByTeam: Record<TeamId, TeamStats>;
}

/* ------------------------------------------------------------------ */
/* Backend API imports                                                */
/* ------------------------------------------------------------------ */

import {
    getDashboardOrganizationContext,
} from "@/features/dashboard/shared/utils/action-result";
import {
    getAttendanceDashboard,
    getAttendanceRecords,
    getCorrectionRequests,
} from "@/features/dashboard/attendance/api/attendance-api";
import { returnToken } from "@/lib/auth/return-token";
import { connection } from "next/server";

function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

function daysAgoIso(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
}

function initialsFromName(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    const first = parts[0]?.[0] ?? "";
    const second = parts.length > 1 ? parts[1]?.[0] ?? "" : parts[0]?.[1] ?? "";
    return `${first}${second}`.toUpperCase() || "?";
}

function avatarBgForStatus(status: string | null | undefined): string {
    switch (status) {
        case "late":
            return "var(--dashboard-avatar-warning-bg)";
        case "absent":
            return "var(--dashboard-avatar-primary-bg)";
        default:
            return "var(--dashboard-avatar-success-bg)";
    }
}

function avatarTextForStatus(status: string | null | undefined): string {
    switch (status) {
        case "late":
            return "var(--dashboard-avatar-warning-text)";
        case "absent":
            return "var(--dashboard-avatar-primary-text)";
        default:
            return "var(--dashboard-avatar-success-text)";
    }
}

async function getOrgId(): Promise<string | null> {
    const context = await getDashboardOrganizationContext();
    return context?.organizationId ?? null;
}

async function getUserName(): Promise<string> {
    const user = await returnToken();
    return user?.name ?? user?.email ?? "Admin";
}

/* ------------------------------------------------------------------ */
/* OverviewTop / TeamSection                                          */
/* ------------------------------------------------------------------ */

function emptyTeamStats(): TeamStats {
    return {
        present: 0,
        expected: 0,
        onTime: 0,
        onTimeDeltaPct: 0,
        late: 0,
        lateDelta: 0,
        absent: 0,
        pending: 0,
    };
}

export async function getOverviewTop(): Promise<OverviewTopData> {
    await connection();
    const orgId = await getOrgId();
    const userName = await getUserName();
    const today = todayIso();

    const teams: TeamOption[] = [
        { id: "all", labelKey: "filter.allTeams" },
        { id: "frontend", labelKey: "filter.frontend" },
        { id: "backend", labelKey: "filter.backend" },
        { id: "uiux", labelKey: "filter.uiux" },
    ];

    const statsByTeam: Record<TeamId, TeamStats> = {
        all: emptyTeamStats(),
        frontend: emptyTeamStats(),
        backend: emptyTeamStats(),
        uiux: emptyTeamStats(),
    };

    if (!orgId) {
        return {
            userName,
            greetingDate: new Date(),
            teams,
            statsByTeam,
        };
    }

    try {
        const data = await getAttendanceDashboard(orgId, { from: today, to: today });

        const totals = data.totals ?? { on_time: 0, late: 0, absent: 0, partial: 0, excused: 0, present: 0 };
        const onTime = totals.on_time ?? 0;
        const late = totals.late ?? 0;
        const absent = totals.absent ?? 0;
        const partial = totals.partial ?? 0;
        const excused = totals.excused ?? 0;
        const present = totals.present ?? 0;
        const expected = onTime + late + absent + partial + excused;

        const allStats: TeamStats = {
            present,
            expected,
            onTime,
            onTimeDeltaPct: 0,
            late,
            lateDelta: 0,
            absent,
            pending: 0,
        };

        // Map backend teams to TeamId keys
        const teamMap: Record<string, TeamId> = {
            frontend: "frontend",
            backend: "backend",
            uiux: "uiux",
        };

        for (const [key, team] of Object.entries(data.teams ?? {})) {
            const teamId = teamMap[key];
            if (teamId) {
                const tOnTime = team.on_time ?? 0;
                const tLate = team.late ?? 0;
                const tAbsent = team.absent ?? 0;
                const tPresent = tOnTime; // backend doesn't separate present, approximate
                const tExpected = tOnTime + tLate + tAbsent;
                statsByTeam[teamId] = {
                    present: tPresent,
                    expected: tExpected,
                    onTime: tOnTime,
                    onTimeDeltaPct: 0,
                    late: tLate,
                    lateDelta: 0,
                    absent: tAbsent,
                    pending: 0,
                };
            }
        }

        statsByTeam.all = allStats;

        return {
            userName,
            greetingDate: new Date(),
            teams,
            statsByTeam,
        };
    } catch {
        return {
            userName,
            greetingDate: new Date(),
            teams,
            statsByTeam,
        };
    }
}

/* ------------------------------------------------------------------ */
/* Attendance by date                                                 */
/* ------------------------------------------------------------------ */

export interface MemberContact {
    name: string;
    initials: string;
    avatarBg: string;
    avatarText: string;
    phone: string;
}

export interface AttendanceDay {
    late: MemberContact[];
    absent: MemberContact[];
}

export interface AttendanceData {
    today: string;

    yesterday: string;
    days: Record<string, AttendanceDay>;
}

export async function getAttendance(): Promise<AttendanceData> {
    await connection();
    const orgId = await getOrgId();
    const today = todayIso();
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    const days: Record<string, AttendanceDay> = {
        [today]: { late: [], absent: [] },
        [yesterday]: { late: [], absent: [] },
    };

    if (!orgId) {
        return { today, yesterday, days };
    }

    try {
        const data = await getAttendanceRecords(orgId, { from: today, to: today });
        const records = data.data ?? [];

        for (const record of records) {
            const status = record.status;
            const date = record.date ?? today;

            if (!days[date]) {
                days[date] = { late: [], absent: [] };
            }

            if (status === "late" || status === "absent") {
                days[date][status === "late" ? "late" : "absent"].push({
                    name: record.name,
                    initials: record.initials || initialsFromName(record.name),
                    avatarBg: avatarBgForStatus(status),
                    avatarText: avatarTextForStatus(status),
                    phone: "",
                });
            }
        }

        return { today, yesterday, days };
    } catch {
        return { today, yesterday, days };
    }
}

/* ------------------------------------------------------------------ */
/* Punctuality (last 14 days, 100% stacked)                           */
/* ------------------------------------------------------------------ */

export interface PunctualityPoint {
    label: string;
    onTime: number;
    late: number;
    absent: number;
}

export async function getPunctuality(): Promise<PunctualityPoint[]> {
    await connection();
    const orgId = await getOrgId();
    const from = daysAgoIso(13);
    const to = todayIso();

    if (!orgId) {
        return [];
    }

    try {
        const data = await getAttendanceDashboard(orgId, { from, to });
        const days = data.days ?? {};

        const points: PunctualityPoint[] = [];
        for (const [dateKey, day] of Object.entries(days)) {
            const onTime = day.on_time ?? 0;
            const late = day.late ?? 0;
            const absent = day.absent ?? 0;
            const total = onTime + late + absent;
            points.push({
                label: dateKey,
                onTime: total > 0 ? Math.round((onTime / total) * 100) : 0,
                late: total > 0 ? Math.round((late / total) * 100) : 0,
                absent: total > 0 ? Math.round((absent / total) * 100) : 0,
            });
        }

        // Sort by date ascending
        points.sort((a, b) => a.label.localeCompare(b.label));
        return points;
    } catch {
        return [];
    }
}

/* ------------------------------------------------------------------ */
/* Needs your review                                                  */
/* ------------------------------------------------------------------ */

export type ReviewStatus = "pendingReview" | "partial" | "late" | "absent";

export interface ReviewItem {
    id: string;
    name: string;
    initials: string;
    avatarBg: string;
    status: ReviewStatus;
    detailKey: string;
}

function statusFromRaw(raw: string | null | undefined): ReviewStatus {
    switch (raw?.toLowerCase()) {
        case "late":
            return "late";
        case "absent":
            return "absent";
        case "partial":
            return "partial";
        default:
            return "pendingReview";
    }
}

export async function getReviewItems(): Promise<ReviewItem[]> {
    const orgId = await getOrgId();

    if (!orgId) {
        return [];
    }

    try {
        const data = await getCorrectionRequests(orgId, { status: "pending" });
        const items = data.data ?? [];

        return items.map((item) => {
            const name =
                item.requested_by?.name ??
                item.attendance?.membership?.user?.name ??
                "—";
            const status = statusFromRaw(item.attendance?.status);
            return {
                id: item.id,
                name,
                initials: initialsFromName(name),
                avatarBg: avatarBgForStatus(status === "late" || status === "absent" ? status : null),
                status,
                detailKey: `review.details.${item.id}`,
            };
        });
    } catch {
        return [];
    }
}

/* ------------------------------------------------------------------ */
/* Live in the office now                                             */
/* ------------------------------------------------------------------ */
/* NOTE: No backend endpoint exists for "who is currently in the office".
   Return an empty list until such an endpoint is available.          */
/* ------------------------------------------------------------------ */

export type PresenceStatus = "available" | "inConversation";

export interface LiveMember {
    id: string;
    name: string;
    initials: string;
    avatarBg: string;
    room: string;
    status: PresenceStatus;
}

export async function getLiveMembers(): Promise<LiveMember[]> {
    return [];
}

/* ------------------------------------------------------------------ */
/* Teams compared (this week)                                         */
/* ------------------------------------------------------------------ */

export interface TeamPunctuality {
    id: Exclude<TeamId, "all">;
    labelKey: string;
    punctual: number;
    fill: string;
}

const TEAM_FILLS: Record<Exclude<TeamId, "all">, string> = {
    frontend: "var(--dashboard-team-violet)",
    backend: "var(--dashboard-chart-blue)",
    uiux: "var(--dashboard-team-cyan)",
};

export async function getTeamComparison(): Promise<TeamPunctuality[]> {
    await connection();
    const orgId = await getOrgId();
    const from = daysAgoIso(6);
    const to = todayIso();

    const teamMap: Record<string, Exclude<TeamId, "all">> = {
        frontend: "frontend",
        backend: "backend",
        uiux: "uiux",
    };

    if (!orgId) {
        return Object.entries(teamMap).map(([, id]) => ({
            id,
            labelKey: `filter.${id}`,
            punctual: 0,
            fill: TEAM_FILLS[id],
        }));
    }

    try {
        const data = await getAttendanceDashboard(orgId, { from, to });
        const teams = data.teams ?? {};

        return Object.entries(teamMap).map(([, id]) => {
            const team = teams[id];
            const onTime = team?.on_time ?? 0;
            const late = team?.late ?? 0;
            const absent = team?.absent ?? 0;
            const total = onTime + late + absent;
            const punctual = total > 0 ? Math.round((onTime / total) * 100) : 0;

            return {
                id,
                labelKey: `filter.${id}`,
                punctual,
                fill: TEAM_FILLS[id],
            };
        });
    } catch {
        return Object.entries(teamMap).map(([, id]) => ({
            id,
            labelKey: `filter.${id}`,
            punctual: 0,
            fill: TEAM_FILLS[id],
        }));
    }
}
