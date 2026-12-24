
export type SessionStatus =
    | "completed"
    | "upcoming"
    | "inProgress"
    | "canceled";

export type SessionPeriod = "thisWeek" | "nextWeek" | "past";

export interface MentorSession {
    id: string;
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    location: string;
    attendedCount: number;
    expectedCount: number;
    status: SessionStatus;
    accent: "purple" | "pink" | "yellow";
    action: "recording" | "join" | "details";
    href?: string;
}
