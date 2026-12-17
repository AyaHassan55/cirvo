/**
 * Typed mock data for the Admin overview page (Figma: "Admin (overview)").
 * Stands in until the real endpoints exist:
 *   GET /api/dashboard/overview            -> getOverviewTop
 *   GET /api/dashboard/attendance?date=…   -> getAttendance
 *   GET /api/dashboard/punctuality         -> getPunctuality
 *   GET /api/dashboard/review-queue        -> getReviewItems
 *   GET /api/dashboard/live-office         -> getLiveMembers
 *   GET /api/dashboard/teams               -> getTeamComparison
 *
 * All getters are async (no artificial delay) so sections can stream behind
 * Suspense exactly like they will once they hit the network.
 */

export type TeamId = "all" | "frontend" | "backend" | "uiux";

export interface TeamOption {
    id: TeamId;
    /** next-intl key, e.g. `filter.allTeams`. */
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
    /** Name used in the greeting, e.g. "Mona". */
    userName: string;
    /** Fixed mock date rendered with Intl for the active locale. */
    greetingDate: Date;
    teams: TeamOption[];
    statsByTeam: Record<TeamId, TeamStats>;
}

const overviewTop: OverviewTopData = {
    userName: "Mona",
    greetingDate: new Date("2026-12-01T00:00:00"),
    teams: [
        { id: "all", labelKey: "filter.allTeams" },
        { id: "frontend", labelKey: "filter.frontend" },
        { id: "backend", labelKey: "filter.backend" },
        { id: "uiux", labelKey: "filter.uiux" },
    ],
    statsByTeam: {
        all: {
            present: 11,
            expected: 14,
            onTime: 6,
            onTimeDeltaPct: 6,
            late: 4,
            lateDelta: 1,
            absent: 1,
            pending: 1,
        },
        frontend: {
            present: 4,
            expected: 5,
            onTime: 3,
            onTimeDeltaPct: 8,
            late: 1,
            lateDelta: 1,
            absent: 0,
            pending: 1,
        },
        backend: {
            present: 4,
            expected: 5,
            onTime: 2,
            onTimeDeltaPct: 4,
            late: 2,
            lateDelta: 1,
            absent: 0,
            pending: 0,
        },
        uiux: {
            present: 3,
            expected: 4,
            onTime: 1,
            onTimeDeltaPct: 5,
            late: 1,
            lateDelta: 1,
            absent: 1,
            pending: 0,
        },
    },
};

export async function getOverviewTop(): Promise<OverviewTopData> {
    return overviewTop;
}

/* ------------------------------------------------------------------ */
/* Attendance by date                                                  */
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
    /** Mock "today" (yyyy-mm-dd). */
    today: string;
    /** Mock "yesterday" (yyyy-mm-dd). */
    yesterday: string;
    days: Record<string, AttendanceDay>;
}

const attendance: AttendanceData = {
    today: "2026-12-01",
    yesterday: "2026-11-30",
    days: {
        "2026-12-01": {
            late: [
                {
                    name: "Karim Saeed",
                    initials: "KS",
                    avatarBg: "var(--dashboard-avatar-warning-bg)",
                    avatarText: "var(--dashboard-avatar-warning-text)",
                    phone: "+1 202 555 0104",
                },
            ],
            absent: [
                {
                    name: "Salma Reda",
                    initials: "SR",
                    avatarBg: "var(--dashboard-avatar-primary-bg)",
                    avatarText: "var(--dashboard-avatar-primary-text)",
                    phone: "+1 202 555 0105",
                },
            ],
        },
        "2026-11-30": {
            late: [
                {
                    name: "Hany Fathy",
                    initials: "HF",
                    avatarBg: "var(--dashboard-avatar-warning-bg)",
                    avatarText: "var(--dashboard-avatar-warning-text)",
                    phone: "+1 202 555 0106",
                },
            ],
            absent: [
                {
                    name: "Nour Hassan",
                    initials: "NH",
                    avatarBg: "var(--dashboard-avatar-primary-bg)",
                    avatarText: "var(--dashboard-avatar-primary-text)",
                    phone: "+1 202 555 0107",
                },
            ],
        },
    },
};

export async function getAttendance(): Promise<AttendanceData> {
    return attendance;
}

/* ------------------------------------------------------------------ */
/* Punctuality (last 14 days, 100% stacked)                            */
/* ------------------------------------------------------------------ */

export interface PunctualityPoint {
    /** Short axis/tooltip label (mock data, like member names). */
    label: string;
    onTime: number;
    late: number;
    absent: number;
}

const punctuality: PunctualityPoint[] = [
    { label: "Nov 18", onTime: 86.4, late: 11.5, absent: 2.1 },
    { label: "Nov 19", onTime: 87.0, late: 9.0, absent: 4.0 },
    { label: "Nov 20", onTime: 84.0, late: 9.3, absent: 6.7 },
    { label: "Nov 21", onTime: 87.7, late: 10.5, absent: 1.8 },
    { label: "Nov 22", onTime: 84.4, late: 10.8, absent: 4.8 },
    { label: "Nov 23", onTime: 85.3, late: 8.5, absent: 6.2 },
    { label: "Nov 24", onTime: 88.8, late: 9.6, absent: 1.6 },
    { label: "Nov 25", onTime: 85.8, late: 9.8, absent: 4.4 },
    { label: "Nov 26", onTime: 82.6, late: 10.1, absent: 7.3 },
    { label: "Nov 27", onTime: 86.4, late: 11.5, absent: 2.1 },
    { label: "Nov 28", onTime: 87.0, late: 9.0, absent: 4.0 },
    { label: "Nov 29", onTime: 84.0, late: 9.3, absent: 6.7 },
    { label: "Nov 30", onTime: 87.7, late: 10.5, absent: 1.8 },
    { label: "Dec 1", onTime: 84.4, late: 10.8, absent: 4.8 },
];

export async function getPunctuality(): Promise<PunctualityPoint[]> {
    return punctuality;
}

/* ------------------------------------------------------------------ */
/* Needs your review                                                   */
/* ------------------------------------------------------------------ */

export type ReviewStatus = "pendingReview" | "partial" | "late" | "absent";

export interface ReviewItem {
    id: string;
    name: string;
    initials: string;
    avatarBg: string;
    status: ReviewStatus;
    /** next-intl key for the detail line, e.g. `review.details.laila`. */
    detailKey: string;
}

const reviewItems: ReviewItem[] = [
    {
        id: "laila-mansour",
        name: "Laila Mansour",
        initials: "LM",
        avatarBg: "var(--warning-600)",
        status: "pendingReview",
        detailKey: "review.details.laila",
    },
    {
        id: "dina-fouad",
        name: "Dina Fouad",
        initials: "DF",
        avatarBg: "var(--dashboard-avatar-violet)",
        status: "partial",
        detailKey: "review.details.dina",
    },
    {
        id: "karim-saeed",
        name: "Karim Saeed",
        initials: "KS",
        avatarBg: "var(--error-600)",
        status: "late",
        detailKey: "review.details.karim",
    },
    {
        id: "salma-reda",
        name: "Salma Reda",
        initials: "SR",
        avatarBg: "var(--success-500)",
        status: "absent",
        detailKey: "review.details.salma",
    },
];

export async function getReviewItems(): Promise<ReviewItem[]> {
    return reviewItems;
}

/* ------------------------------------------------------------------ */
/* Live in the office now                                              */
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

const liveMembers: LiveMember[] = [
    {
        id: "omar-haddad",
        name: "Omar Haddad",
        initials: "OH",
        avatarBg: "var(--dashboard-avatar-violet)",
        room: "Studio A",
        status: "inConversation",
    },
    {
        id: "sara-nabil",
        name: "Sara Nabil",
        initials: "SN",
        avatarBg: "var(--dashboard-chart-blue)",
        room: "Mentor desks",
        status: "available",
    },
    {
        id: "youssef-kamal",
        name: "Youssef Kamal",
        initials: "YK",
        avatarBg: "var(--dashboard-avatar-cyan)",
        room: "Lounge",
        status: "available",
    },
    {
        id: "nour-hassan",
        name: "Nour Hassan",
        initials: "NH",
        avatarBg: "var(--success-500)",
        room: "Lobby",
        status: "inConversation",
    },
    {
        id: "hany-fathy",
        name: "Hany Fathy",
        initials: "HF",
        avatarBg: "var(--secondary-500)",
        room: "Studio A",
        status: "available",
    },
    {
        id: "farida-aly",
        name: "Farida Aly",
        initials: "FA",
        avatarBg: "var(--warning-600)",
        room: "Mentor desks",
        status: "available",
    },
];

export async function getLiveMembers(): Promise<LiveMember[]> {
    return liveMembers;
}

/* ------------------------------------------------------------------ */
/* Teams compared (this week)                                          */
/* ------------------------------------------------------------------ */

export interface TeamPunctuality {
    id: Exclude<TeamId, "all">;
    /** Reuses the `filter.*` keys so names stay in sync with the filter. */
    labelKey: string;
    punctual: number;
    fill: string;
}

const teamComparison: TeamPunctuality[] = [
    { id: "frontend", labelKey: "filter.frontend", punctual: 94, fill: "var(--dashboard-team-violet)" },
    { id: "backend", labelKey: "filter.backend", punctual: 87, fill: "var(--dashboard-chart-blue)" },
    { id: "uiux", labelKey: "filter.uiux", punctual: 91, fill: "var(--dashboard-team-cyan)" },
];

export async function getTeamComparison(): Promise<TeamPunctuality[]> {
    return teamComparison;
}
