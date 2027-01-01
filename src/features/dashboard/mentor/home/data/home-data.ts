"use server";

import { connection } from "next/server";

import type {
    FollowUpStudent,
    MentorHomeData,
    MentorHomeKpis,
    NextSession,
    TodaySession,
} from "../types";
import type { ScheduledSessionResource } from "@/features/dashboard/schedules/types";

import { getScheduledSessions, getSchedule } from "@/features/dashboard/schedules/api/schedules";
import { getAttendanceDashboard, getAttendanceRecords } from "@/features/dashboard/attendance/api/attendance-api";
import { getOrganizationRecordings } from "@/features/dashboard/recordings/api/api";
import { getDashboardOrganizationContext } from "@/features/dashboard/shared/utils/action-result";
import { returnToken } from "@/lib/auth/return-token";

/** Fallback shown when the upcoming-session card has no real session. */
const EMPTY_NEXT_SESSION: NextSession = {
    title: "No upcoming session",
    startTime: "",
    endTime: "",
    room: "",
    studentsExpected: 0,
    graceMinutes: 0,
    startsInMinutes: 0,
};

/** Default attendance minimum used when the backend does not expose one. */
const DEFAULT_ATTENDANCE_MINIMUM = 80;

function toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatTime(value: string | null | undefined): string {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
}

function minutesUntil(value: string | null | undefined): number {
    if (!value) return 0;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 0;
    return Math.max(0, Math.round((date.getTime() - Date.now()) / 60000));
}

function computeInitials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase())
        .slice(0, 2)
        .join("") || "?";
}

function avatarFor(status: FollowUpStudent["status"]): string {
    switch (status) {
        case "late":
            return "bg-[#DFF3FA] text-[#0E7490]";
        case "belowMinimum":
            return "bg-[#F2F2F3] text-gray-700";
        case "underReview":
        default:
            return "bg-primary-100 text-primary-500";
    }
}

/** Resolve the display name for each schedule referenced by today's sessions. */
async function getScheduleNames(
    scheduleIds: string[],
): Promise<Map<string, string>> {
    const names = new Map<string, string>();
    await Promise.all(
        [...new Set(scheduleIds)].map(async (scheduleId) => {
            try {
                const result = await getSchedule(scheduleId);
                if (result.success) {
                    names.set(scheduleId, result.data.name);
                }
            } catch {
                // Fall back to a generic title for this session.
            }
        }),
    );
    return names;
}

export async function getMentorHomeData(): Promise<MentorHomeData> {
    await connection();
    const today = toDateKey(new Date());

    // --- Organization + mentor identity -------------------------------------
    let organizationId: string | null = null;
    try {
        const context = await getDashboardOrganizationContext();
        organizationId = context?.organizationId ?? null;
    } catch {
        organizationId = null;
    }

    let mentorName = "Mentor";
    try {
        const user = await returnToken();
        if (user?.name) mentorName = user.name;
    } catch {
        // Keep the default name.
    }

    // --- Today's scheduled sessions -----------------------------------------
    let sessions: ScheduledSessionResource[] = [];
    try {
        const result = await getScheduledSessions({ from: today, to: today });
        if (result.success) {
            sessions = result.data.items;
        }
    } catch {
        sessions = [];
    }

    const scheduleNames = await getScheduleNames(
        sessions.map((session) => session.scheduleId),
    );

    const now = new Date();
    const activeSessions = sessions.filter(
        (session) => session.state === "scheduled",
    );

    const todaySessions: TodaySession[] = activeSessions.map((session) => {
        const ended =
            new Date(session.endsAt).getTime() <= now.getTime();
        const status: "done" | "next" = ended ? "done" : "next";
        return {
            id: session.id,
            title: scheduleNames.get(session.scheduleId) ?? "Session",
            startTime: formatTime(session.startsAt),
            endTime: formatTime(session.endsAt),
            location: session.room?.name ?? "",
            status,
            accent: status === "next" ? "violet" : "pink",
        };
    });

    const sessionsToday = activeSessions.length;

    // --- Next session: earliest not-yet-ended session today -----------------
    const upcoming = activeSessions
        .filter(
            (session) =>
                new Date(session.endsAt).getTime() > now.getTime(),
        )
        .sort(
            (a, b) =>
                new Date(a.startsAt).getTime() -
                new Date(b.startsAt).getTime(),
        );
    const next = upcoming[0];

    const nextSession: NextSession = next
        ? {
              title: scheduleNames.get(next.scheduleId) ?? "Session",
              startTime: formatTime(next.startsAt),
              endTime: formatTime(next.endsAt),
              room: next.room?.name ?? "",
              studentsExpected: 0,
              graceMinutes: next.policy?.graceMinutes ?? 0,
              startsInMinutes: minutesUntil(next.startsAt),
          }
        : EMPTY_NEXT_SESSION;

    let cohort = "Cohort";
    const firstSession = activeSessions[0];
    if (firstSession) {
        const name = scheduleNames.get(firstSession.scheduleId);
        if (name) cohort = name;
    }

    // --- KPIs from the attendance dashboard ---------------------------------
    let onTime = 0;
    let late = 0;
    let absent = 0;
    let partial = 0;
    let excused = 0;
    let present = 0;

    if (organizationId) {
        try {
            const dashboard = await getAttendanceDashboard(organizationId, {
                from: today,
                to: today,
            });
            onTime = dashboard.totals.on_time ?? 0;
            late = dashboard.totals.late ?? 0;
            absent = dashboard.totals.absent ?? 0;
            partial = dashboard.totals.partial ?? 0;
            excused = dashboard.totals.excused ?? 0;
            present = dashboard.totals.present ?? 0;
        } catch {
            // Keep the zero defaults.
        }
    }

    const studentsTotal = onTime + late + absent + partial + excused;
    const studentsPresent = present;
    const attendanceRate = studentsTotal
        ? Math.round((studentsPresent / studentsTotal) * 100)
        : 0;

    // --- Recordings this week -----------------------------------------------
    let recordingsThisWeek = 0;
    if (organizationId) {
        try {
            const weekStart = toDateKey(
                new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
            );
            const recordings = await getOrganizationRecordings(
                organizationId,
                { from: weekStart, to: today },
            );
            recordingsThisWeek =
                recordings.meta.total ?? recordings.items.length ?? 0;
        } catch {
            recordingsThisWeek = 0;
        }
    }

    const kpis: MentorHomeKpis = {
        studentsPresent,
        studentsTotal,
        lateToday: late,
        attendanceRate,
        attendanceMinimum: DEFAULT_ATTENDANCE_MINIMUM,
        recordingsThisWeek,
    };

    // --- Follow-up students (late / absent today) ---------------------------
    let followUpStudents: FollowUpStudent[] = [];
    if (organizationId) {
        try {
            const records = await getAttendanceRecords(organizationId, {
                from: today,
                to: today,
                role: "student",
            });
            const rows = records.data ?? [];
            followUpStudents = rows
                .filter(
                    (row) => row.status === "late" || row.status === "absent",
                )
                .map((row) => {
                    const isLate = row.status === "late";
                    return {
                        id: row.id,
                        name: row.name,
                        initials: row.initials ?? computeInitials(row.name),
                        detail: isLate
                            ? row.latenessMin > 0
                                ? `Late ${row.latenessMin} min today`
                                : "Late today"
                            : "Absent today",
                        status: isLate
                            ? ("late" as const)
                            : ("belowMinimum" as const),
                        avatarClassName: avatarFor(
                            isLate ? "late" : "belowMinimum",
                        ),
                    };
                });
        } catch {
            followUpStudents = [];
        }
    }

    return {
        mentorName,
        sessionsToday,
        studentsInCohort: studentsTotal,
        cohort,
        nextSession,
        kpis,
        todaySessions,
        followUpStudents,
    };
}
