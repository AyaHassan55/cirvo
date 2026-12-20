import type { NavConfig } from "@/features/dashboard/shared/config/types";


export const mentorNavigation: NavConfig = {
    role: "mentor",
    labelNs: "dashboardMentor",
    groups: [
        {
            id: "main",
            items: [
                {
                    id: "home",
                    href: "/mentor",
                    labelKey: "nav.home",
                    icon: "LayoutDashboard",
                    end: true,
                },
                {
                    id: "office",
                    href: "/mentor/office",
                    labelKey: "nav.office",
                    icon: "Building",
                },
                {
                    id: "messages",
                    href: "/mentor/messages",
                    labelKey: "nav.messages",
                    icon: "MessageSquare",
                    badge: 2,
                },
                {
                    id: "sessions",
                    href: "/mentor/sessions",
                    labelKey: "nav.mySessions",
                    icon: "CalendarDays",
                },
                {
                    id: "attendance",
                    href: "/mentor/student-attendance",
                    labelKey: "nav.studentAttendance",
                    icon: "ListChecks",
                    badge: 2,
                },
                {
                    id: "recording",
                    href: "/mentor/recording",
                    labelKey: "nav.recording",
                    icon: "Video",
                },
                {
                    id: "my-attendance",
                    href: "/mentor/my-attendance",
                    labelKey: "nav.myAttendance",
                    icon: "Clock",
                },
                {
                    id: "preferences",
                    href: "/mentor/preferences",
                    labelKey: "nav.preferences",
                    icon: "Settings2",
                },
            ],
        },
    ],
};
