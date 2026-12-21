import type { StudentOverviewData } from "../types";

/**
 * Temporary in-memory source for the Student Overview
 * (Figma 360:41116). Replace the getter below with the real API call when the
 * endpoint exists; the presentation only consumes `StudentOverviewData`.
 */

const MOCK_STUDENT_OVERVIEW: StudentOverviewData = {
    studentName: "Nour",
    cohort: "Frontend",
    mentorName: "Omar Haddad",
    nextSession: {
        title: "Frontend cohort",
        startTime: "6:00 PM",
        endTime: "10:00 PM",
        room: "Studio A",
        mentorName: "Omar Haddad",
        graceMinutes: 10,
        startsInMinutes: 25,
    },
    kpis: {
        attendanceRate: 92,
        attendanceMinimum: 80,
        timesLate: 2,
        connectedHours: 71,
        scheduledHours: 76,
        sessionsLeft: 3,
    },
    todaySchedule: {
        title: "Frontend cohort",
        startTime: "6:00 PM",
        endTime: "10:00 PM",
        location: "Studio A",
        status: "next",
    },
    mentorMessage: {
        mentorName: "Omar Haddad",
        initials: "OH",
        avatarClassName: "bg-[#D7D5EC] text-primary-500",
        hoursAgo: 2,
        message:
            "Today we'll review the dashboard project. Have the screen you'll present ready before 6.",
    },
    recordings: [
        {
            id: "frontend-nov-29",
            session: "Frontend cohort",
            date: "2026-11-29",
            duration: "4h",
        },
        {
            id: "frontend-nov-28",
            session: "Frontend cohort",
            date: "2026-11-28",
            duration: "3h 50m",
        },
    ],
};

export async function getStudentOverviewData(): Promise<StudentOverviewData> {
    return MOCK_STUDENT_OVERVIEW;
}
