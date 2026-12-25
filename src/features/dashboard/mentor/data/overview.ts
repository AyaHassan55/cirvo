import { getTranslations } from "next-intl/server";

import type {
    OverviewModel,
    OverviewRow,
    SessionStatus,
} from "@/features/dashboard/overview/config/types";

const SESSION_STATUS_KEY: Record<SessionStatus, string> = {
    upcoming: "session.status.upcoming",
    inProgress: "session.status.inProgress",
    completed: "session.status.completed",
    canceled: "session.status.canceled",
};

/**
 * Builds the Mentor Overview model (Figma 360-29242 "Frame 501"):
 * greeting + banner row, 4 KPI cards (264×104, r14), then a 2+1+2 panel grid.
 * All copy resolves from the `dashboardMentor` namespace.
 */
export async function getMentorOverviewModel(): Promise<OverviewModel> {
    const t = await getTranslations("dashboardMentor");

    const rows: OverviewRow[] = [
        {
            eyebrow: t("greeting.eyebrow"),
            title: t("greeting.title"),
            meta: t("greeting.meta"),
            banner: {
                eyebrow: t("banner.eyebrow"),
                action: {
                    label: t("banner.action"),
                    href: "/mentor/sessions",
                    appearance: "gradient",
                },
            },
        },
        {
            kpis: [
                { value: "4", label: t("kpi.thisWeek") },
                { value: "2", label: t("kpi.nextToday"), valueClassName: "font-medium" },
                { value: "23", label: t("kpi.activeStudents"), valueClassName: "font-medium" },
                { value: "42", label: t("kpi.totalHours") },
            ],
        },
        {
            columns: [
                {
                    span: 2,
                    height: 214,
                    panel: {
                        id: "sessions",
                        title: t("panels.sessions.title"),
                        action: {
                            label: t("panels.schedule"),
                            href: "/mentor/sessions",
                            appearance: "outline",
                        },
                        content: {
                            kind: "session-list",
                            rows: [
                                {
                                    title: t("panels.sessions.item1.title"),
                                    meta: t("panels.sessions.item1.meta"),
                                    time: t("panels.sessions.item1.time"),
                                    status: "upcoming",
                                    statusLabel: t(SESSION_STATUS_KEY.upcoming),
                                },
                                {
                                    title: t("panels.sessions.item2.title"),
                                    meta: t("panels.sessions.item2.meta"),
                                    time: t("panels.sessions.item2.time"),
                                    status: "inProgress",
                                    statusLabel: t(SESSION_STATUS_KEY.inProgress),
                                },
                                {
                                    title: t("panels.sessions.item3.title"),
                                    meta: t("panels.sessions.item3.meta"),
                                    time: t("panels.sessions.item3.time"),
                                    status: "completed",
                                    statusLabel: t(SESSION_STATUS_KEY.completed),
                                },
                            ],
                        },
                    },
                },
                {
                    span: 1,
                    height: 286,
                    panel: {
                        id: "mentor-note",
                        title: t("panels.note.title"),
                        content: {
                            kind: "mentor-note",
                            lines: [
                                t("panels.note.line1"),
                                t("panels.note.line2"),
                            ],
                        },
                    },
                },
                {
                    span: 2,
                    height: 286,
                    panel: {
                        id: "recordings",
                        title: t("panels.recordings.title"),
                        content: {
                            kind: "recordings",
                            rows: [
                                {
                                    title: t("panels.recordings.item1.title"),
                                    meta: t("panels.recordings.item1.meta"),
                                },
                                {
                                    title: t("panels.recordings.item2.title"),
                                    meta: t("panels.recordings.item2.meta"),
                                },
                                {
                                    title: t("panels.recordings.item3.title"),
                                    meta: t("panels.recordings.item3.meta"),
                                },
                            ],
                        },
                    },
                },
            ],
        },
    ];

    return { variant: "mentor", rows };
}
