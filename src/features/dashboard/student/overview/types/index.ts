/** Next session shown in the dark Overview banner. */
export interface OverviewNextSession {
    title: string;
    startTime: string;
    endTime: string;
    room: string;
    mentorName: string;
    graceMinutes: number;
    startsInMinutes: number;
}

/** Four statistic cards under the banner. */
export interface OverviewKpis {
    attendanceRate: number;
    attendanceMinimum: number;
    timesLate: number;
    connectedHours: number;
    scheduledHours: number;
    sessionsLeft: number;
}

export type OverviewScheduleStatus = "next" | "done" | "upcoming";

export interface OverviewScheduleItem {
    title: string;
    startTime: string;
    endTime: string;
    location: string;
    status: OverviewScheduleStatus;
}

export interface OverviewMentorMessage {
    mentorName: string;
    initials: string;
    avatarClassName: string;
    hoursAgo: number;
    message: string;
}

export interface OverviewRecording {
    id: string;
    session: string;
    /** ISO date, `yyyy-mm-dd`. */
    date: string;
    duration: string;
}

/** Everything the Student Overview presentation needs. */
export interface StudentOverviewData {
    /** First name used by the greeting. */
    studentName: string;
    cohort: string;
    mentorName: string;
    nextSession: OverviewNextSession;
    kpis: OverviewKpis;
    todaySchedule: OverviewScheduleItem;
    mentorMessage: OverviewMentorMessage;
    recordings: OverviewRecording[];
}
