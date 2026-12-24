import { getTranslations } from "next-intl/server";

import type {
    OverviewModel,
    OverviewRow,
    OverviewPersonStatus,
    SessionStatus,
} from "@/features/dashboard/overview/config/types";

const SESSION_STATUS_KEY: Record<SessionStatus, string> = {
    upcoming: "session.status.upcoming",
    inProgress: "session.status.inProgress",
    completed: "session.status.completed",
    canceled: "session.status.canceled",
};

const PERSON_STATUS_KEY: Record<OverviewPersonStatus, string> = {
    present: "person.status.present",
    late: "person.status.late",
    absent: "person.status.absent",
};

/**
 * Builds the Student Overview model (Figma 360-41116 "Frame 501"):
 * no greeting row, a 3-card KPI row (r24, gradient first card), then three
 * equal panels (365.33×247, r24). All copy resolves from the
 * `dashboardStudent` namespace.
 */
export async function getStudentOverviewModel(): Promise<OverviewModel> {
    const t = await getTranslations("dashboardStudent");

    const rows: OverviewRow[] = [
        null,
        {
            kpis: [
                { value: "4", label: t("kpi.thisWeek"), valueColor: "gradient" },
                {
                    value: "2",
                    label: t("kpi.upcoming"),
                    valueClassName: "text-[#9B5CFF]",
                },
                {
                    value: "2",
                    label: t("kpi.missed"),
                    valueClassName: "text-[#E0435C]",
                },
            ],
        },
        {
            columns: [
                {
                    span: 1,
                    height: 247,
                    panel: {
                        id: "sessions",
                        title: t("panels.sessions.title"),
                        action: {
                            label: t("panels.viewAll"),
                            href: "/student/schedules",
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
                                    status: "completed",
                                    statusLabel: t(SESSION_STATUS_KEY.completed),
                                },
                                {
                                    title: t("panels.sessions.item3.title"),
                                    meta: t("panels.sessions.item3.meta"),
                                    time: t("panels.sessions.item3.time"),
                                    status: "canceled",
                                    statusLabel: t(SESSION_STATUS_KEY.canceled),
                                },
                            ],
                        },
                    },
                },
                {
                    span: 1,
                    height: 247,
                    panel: {
                        id: "people",
                        title: t("panels.people.title"),
                        content: {
                            kind: "people-list",
                            rows: [
                                {
                                    name: t("panels.people.item1.name"),
                                    group: t("panels.people.item1.group"),
                                    status: "present",
                                    statusLabel: t(PERSON_STATUS_KEY.present),
                                },
                                {
                                    name: t("panels.people.item2.name"),
                                    group: t("panels.people.item2.group"),
                                    status: "late",
                                    statusLabel: t(PERSON_STATUS_KEY.late),
                                },
                                {
                                    name: t("panels.people.item3.name"),
                                    group: t("panels.people.item3.group"),
                                    status: "absent",
                                    statusLabel: t(PERSON_STATUS_KEY.absent),
                                },
                            ],
                        },
                    },
                },
                {
                    span: 1,
                    height: 247,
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

    return { variant: "student", rows };
}
