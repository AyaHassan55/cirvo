import type { StudentOverviewData } from "../types";
import { connection } from "next/server";
import type { ScheduledSessionResource } from "@/features/dashboard/schedules/types";
import type { Conversation } from "@/features/dashboard/message/types";
import type { RecordingResource } from "@/features/dashboard/recordings/types";

import { getScheduledSessions } from "@/features/dashboard/schedules/api/schedules";
import { getAttendanceDashboard } from "@/features/dashboard/attendance/api/attendance-api";
import { getOrganizationRecordings } from "@/features/dashboard/recordings/api/api";
import { getOrganizationConversations } from "@/features/dashboard/message/api/api";
import { getDashboardOrganizationContext } from "@/features/dashboard/shared/utils/action-result";
import { returnToken } from "@/lib/auth/return-token";

const DEFAULT_GRACE_MINUTES = 10;
const DEFAULT_ATTENDANCE_MINIMUM = 80;
const DEFAULT_AVATAR_CLASS_NAME = "bg-[#D7D5EC] text-primary-500";

function formatDateYMD(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatTime(iso: string | null | undefined): string {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours}:${minutes.toString().padStart(2, "0")} ${period}`;
}

function startsInMinutes(iso: string | null | undefined): number {
    if (!iso) return 0;
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return 0;
    return Math.max(0, Math.round((date.getTime() - Date.now()) / 60000));
}

function hoursAgo(iso: string | null | undefined): number {
    if (!iso) return 0;
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return 0;
    return Math.max(0, Math.round((Date.now() - date.getTime()) / 3600000));
}

function initialsFromName(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase())
        .slice(0, 2)
        .join("");
}

function formatDuration(seconds: number | null | undefined): string {
    const total = seconds ?? 0;
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return "0m";
}

function emptyData(): StudentOverviewData {
    return {
        studentName: "Student",
        cohort: "",
        mentorName: "",
        nextSession: {
            title: "",
            startTime: "",
            endTime: "",
            room: "",
            mentorName: "",
            graceMinutes: DEFAULT_GRACE_MINUTES,
            startsInMinutes: 0,
        },
        kpis: {
            attendanceRate: 0,
            attendanceMinimum: DEFAULT_ATTENDANCE_MINIMUM,
            timesLate: 0,
            connectedHours: 0,
            scheduledHours: 0,
            sessionsLeft: 0,
        },
        todaySchedule: {
            title: "",
            startTime: "",
            endTime: "",
            location: "",
            status: "next",
        },
        mentorMessage: {
            mentorName: "",
            initials: "",
            avatarClassName: DEFAULT_AVATAR_CLASS_NAME,
            hoursAgo: 0,
            message: "",
        },
        recordings: [],
    };
}

export async function getStudentOverviewData(): Promise<StudentOverviewData> {
    await connection();
    const data = emptyData();

    try {
        const [user, context] = await Promise.all([
            returnToken(),
            getDashboardOrganizationContext(),
        ]);

        if (user?.name) {
            const firstName = user.name.split(/\s+/).filter(Boolean)[0];
            if (firstName) data.studentName = firstName;
        }

        if (!context) {
            return data;
        }

        const { organizationId } = context;
        const today = formatDateYMD(new Date());
        const fromAttendance = formatDateYMD(
            new Date(Date.now() - 29 * 24 * 60 * 60 * 1000),
        );

        // ------------------------------------------------------------------
        // Scheduled sessions -> nextSession, todaySchedule, cohort
        // ------------------------------------------------------------------
        let sessions: ScheduledSessionResource[] = [];
        try {
            const result = await getScheduledSessions({
                from: today,
                to: today,
                state: "scheduled",
            });
            if (result.success) {
                sessions = result.data.items;
            }
        } catch {
            sessions = [];
        }

        sessions.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
        const now = new Date();
        const upcoming = sessions.find((s) => new Date(s.startsAt) > now);
        const todaySession = sessions[0];

        if (upcoming) {
            data.nextSession = {
                title: upcoming.room?.name ?? "Session",
                startTime: formatTime(upcoming.startsAt),
                endTime: formatTime(upcoming.endsAt),
                room: upcoming.room?.name ?? "",
                mentorName: data.mentorName,
                graceMinutes: upcoming.policy?.graceMinutes ?? DEFAULT_GRACE_MINUTES,
                startsInMinutes: startsInMinutes(upcoming.startsAt),
            };
        }
        if (todaySession) {
            const starts = new Date(todaySession.startsAt);
            const ends = new Date(todaySession.endsAt);
            const status =
                starts > now
                    ? "next"
                    : ends < now
                        ? "done"
                        : "upcoming";
            data.todaySchedule = {
                title: todaySession.room?.name ?? "Session",
                startTime: formatTime(todaySession.startsAt),
                endTime: formatTime(todaySession.endsAt),
                location: todaySession.room?.name ?? "",
                status,
            };
        }
        const cohortSession = sessions.find(
            (s) => s.membership?.teams?.[0]?.name,
        );
        if (cohortSession?.membership?.teams?.[0]?.name) {
            data.cohort = cohortSession.membership.teams[0].name;
        }

        // ------------------------------------------------------------------
        // Conversations -> mentorName, mentorMessage
        // ------------------------------------------------------------------
        let conversations: Conversation[] = [];
        try {
            const result = await getOrganizationConversations(organizationId);
            conversations = result.items;
        } catch {
            conversations = [];
        }

        const mentorConversation = conversations.find((c) => c.other?.name);
        if (mentorConversation?.other) {
            data.mentorName = mentorConversation.other.name;
            if (upcoming) {
                data.nextSession.mentorName = mentorConversation.other.name;
            }
            data.mentorMessage = {
                mentorName: mentorConversation.other.name,
                initials: initialsFromName(mentorConversation.other.name),
                avatarClassName: DEFAULT_AVATAR_CLASS_NAME,
                hoursAgo: hoursAgo(mentorConversation.lastMessageAt),
                message: mentorConversation.lastMessage?.body ?? "",
            };
        }

        // ------------------------------------------------------------------
        // Attendance dashboard -> kpis
        // ------------------------------------------------------------------
        try {
            const attendance = await getAttendanceDashboard(organizationId, {
                from: fromAttendance,
                to: today,
            });
            const totals = attendance.totals;
            const onTime = totals.on_time ?? 0;
            const late = totals.late ?? 0;
            const absent = totals.absent ?? 0;
            const partial = totals.partial ?? 0;
            const excused = totals.excused ?? 0;
            const present = totals.present ?? 0;
            const total = onTime + late + absent + partial + excused + present;
            data.kpis = {
                attendanceRate: total > 0 ? Math.round((present / total) * 100) : 0,
                attendanceMinimum: DEFAULT_ATTENDANCE_MINIMUM,
                timesLate: late,
                connectedHours: 0,
                scheduledHours: 0,
                sessionsLeft: 0,
            };
        } catch {
            data.kpis = emptyData().kpis;
        }

        // ------------------------------------------------------------------
        // Recordings -> recordings (student-scoped, newest first)
        // ------------------------------------------------------------------
        let recordingResources: RecordingResource[] = [];
        try {
            const result = await getOrganizationRecordings(organizationId);
            recordingResources = result.items;
        } catch {
            recordingResources = [];
        }

        recordingResources
            .slice()
            .sort((a, b) => {
                const aa = a.startedAt ? new Date(a.startedAt).getTime() : 0;
                const bb = b.startedAt ? new Date(b.startedAt).getTime() : 0;
                return bb - aa;
            })
            .forEach((r) => {
                data.recordings.push({
                    id: r.id,
                    session: r.sessionName ?? "",
                    date: r.startedAt
                        ? formatDateYMD(new Date(r.startedAt))
                        : "",
                    duration: formatDuration(r.durationSeconds),
                });
            });

        return data;
    } catch {
        return data;
    }
}
