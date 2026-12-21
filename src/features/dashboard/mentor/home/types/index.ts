/** Status pill of a session in the "Today's sessions" card. */
export type HomeSessionStatus = "done" | "next";

/** Accent bar colour drawn at the start of a session row. */
export type HomeSessionAccent = "pink" | "violet";

/** Reason a student appears in the follow-up card. */
export type FollowUpStatus = "late" | "belowMinimum" | "underReview";

/** The dark banner at the top of the Home page. */
export interface NextSession {
    title: string;
    startTime: string;
    endTime: string;
    room: string;
    studentsExpected: number;
    graceMinutes: number;
    startsInMinutes: number;
}

/** The four statistic cards under the banner. */
export interface MentorHomeKpis {
    studentsPresent: number;
    studentsTotal: number;
    lateToday: number;
    attendanceRate: number;
    attendanceMinimum: number;
    recordingsThisWeek: number;
}

export interface TodaySession {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    location: string;
    status: HomeSessionStatus;
    accent: HomeSessionAccent;
}

export interface FollowUpStudent {
    id: string;
    name: string;
    initials: string;
    /** Backend-provided detail line; never translated. */
    detail: string;
    status: FollowUpStatus;
    avatarClassName: string;
}

/** Everything the mentor Home presentation needs. */
export interface MentorHomeData {
    mentorName: string;
    sessionsToday: number;
    studentsInCohort: number;
    cohort: string;
    nextSession: NextSession;
    kpis: MentorHomeKpis;
    todaySessions: TodaySession[];
    followUpStudents: FollowUpStudent[];
}
