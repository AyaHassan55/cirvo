import type { MentorHomeData } from "../types";

/**
 * Temporary in-memory source for the Mentor Home page.
 *
 * The presentation layer only consumes `MentorHomeData`. When the backend is
 * ready, replace the getter at the bottom of this file with the real API call
 * and map the response into the same shape.
 */

const MOCK_MENTOR_HOME: MentorHomeData = {
    mentorName: "Yusuf",
    sessionsToday: 2,
    studentsInCohort: 8,
    cohort: "Frontend",
    nextSession: {
        title: "Frontend cohort",
        startTime: "6:00 PM",
        endTime: "10:00 PM",
        room: "Studio A",
        studentsExpected: 8,
        graceMinutes: 10,
        startsInMinutes: 25,
    },
    kpis: {
        studentsPresent: 5,
        studentsTotal: 8,
        lateToday: 2,
        attendanceRate: 96,
        attendanceMinimum: 80,
        recordingsThisWeek: 3,
    },
    todaySessions: [
        {
            id: "office-hours",
            title: "Office hours",
            startTime: "2:00 PM",
            endTime: "4:00 PM",
            location: "Mentor desks",
            status: "done",
            accent: "pink",
        },
        {
            id: "frontend-cohort",
            title: "Frontend cohort",
            startTime: "6:00 PM",
            endTime: "10:00 PM",
            location: "Studio A",
            status: "next",
            accent: "violet",
        },
    ],
    followUpStudents: [
        {
            id: "sara-nabil",
            name: "Sara Nabil",
            initials: "SN",
            detail: "Late 12 min twice this week",
            status: "late",
            avatarClassName: "bg-[#DFF3FA] text-[#0E7490]",
        },
        {
            id: "ziad-morsy",
            name: "Ziad Morsy",
            initials: "ZM",
            detail: "74% attendance, below the minimum",
            status: "belowMinimum",
            avatarClassName: "bg-[#F2F2F3] text-gray-700",
        },
        {
            id: "mariam-tarek",
            name: "Mariam Tarek",
            initials: "MT",
            detail: "Requested a review of Nov 28 attendance",
            status: "underReview",
            avatarClassName: "bg-primary-100 text-primary-500",
        },
    ],
};

export async function getMentorHomeData(): Promise<MentorHomeData> {
    return MOCK_MENTOR_HOME;
}
