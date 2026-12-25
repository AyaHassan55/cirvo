
import type { MentorSession } from "../types/sessions.types";

function addDays(days: number) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
}

function formatDate(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function createSession(
    id: string,
    days: number,
    title: string,
    startTime: string,
    endTime: string,
    location: string,
    attendedCount: number,
    expectedCount: number,
    status: MentorSession["status"],
    accent: MentorSession["accent"],
    action: MentorSession["action"],
): MentorSession {
    return {
        id,
        date: formatDate(addDays(days)),
        title,
        startTime,
        endTime,
        location,
        attendedCount,
        expectedCount,
        status,
        accent,
        action,
    };
}

export const MOCK_MENTOR_SESSIONS: MentorSession[] = [
    createSession(
        "1", -7, "Frontend cohort",
        "09:00 AM", "01:00 PM", "Studio A",
        8, 8, "completed", "purple", "recording",
    ),
    createSession(
        "2", -5, "Office hours",
        "02:00 PM", "04:00 PM", "Mentor desks",
        3, 3, "completed", "pink", "recording",
    ),
    createSession(
        "3", -3, "Frontend cohort",
        "09:00 AM", "01:00 PM", "Studio A",
        7, 8, "completed", "purple", "recording",
    ),
    createSession(
        "4", 0, "Frontend cohort",
        "06:00 PM", "10:00 PM", "Studio A",
        0, 8, "inProgress", "purple", "join",
    ),
    createSession(
        "5", 1, "Project review",
        "06:00 PM", "08:00 PM", "Focus room",
        0, 4, "upcoming", "yellow", "details",
    ),
    createSession(
        "6", 2, "Frontend cohort",
        "06:00 PM", "10:00 PM", "Studio A",
        0, 8, "upcoming", "purple", "details",
    ),
    createSession(
        "7", 7, "React workshop",
        "10:00 AM", "12:00 PM", "Studio B",
        0, 10, "upcoming", "pink", "details",
    ),
    createSession(
        "8", 9, "Code review",
        "04:00 PM", "06:00 PM", "Focus room",
        0, 5, "upcoming", "yellow", "details",
    ),
];
